const router = require("express").Router();
const { z } = require("zod");
const rateLimit = require("express-rate-limit");
const prisma = require("../db");
const { auth } = require("../middleware");
const { planState } = require("../lib/subscription");
const { processJob } = require("../lib/processJob");
const getQueue = () => require("../queue").finderQueue; // not loaded on Vercel (no Redis there)
const ON_VERCEL = !!process.env.VERCEL;

const schema = z.object({
  urls: z.array(z.string().min(3).max(300)).min(1).max(500),
  mode: z.enum(["single", "multiple"]).default("multiple"),
  emailType: z.enum(["domain", "free", "all"]).default("all"),
  priority: z.array(z.string().trim().toLowerCase().max(30)).max(20).default([]),
});

function normalize(list) {
  const seen = new Map();
  for (const raw of list) {
    try {
      const u = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : "https://" + raw.trim());
      if (!u.hostname.includes(".")) continue;
      const key = u.hostname.replace(/^www\./, "");
      if (!seen.has(key)) seen.set(key, u.origin + (u.pathname === "/" ? "" : u.pathname));
    } catch {}
  }
  return [...seen.values()];
}

router.use(auth);
router.post("/jobs", rateLimit({ windowMs: 60_000, max: 10 }), async (req, res) => {
  const p = schema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Add at least one website." });
  const urls = normalize(p.data.urls);
  if (!urls.length) return res.status(400).json({ error: "No valid websites found." });
  const { unlimited, inputsPerSearch } = await planState(req.user.id);
  if (urls.length > inputsPerSearch) return res.status(400).json({ error: `Your plan allows ${inputsPerSearch} websites per search.` });
  if (!unlimited && req.user.credits < urls.length) return res.status(402).json({ error: "Not enough credits. Choose a plan to continue." });
  const job = await prisma.job.create({ data: { userId: req.user.id, total: urls.length, input: urls, options: { mode: p.data.mode, emailType: p.data.emailType, priority: p.data.priority } } });
  if (ON_VERCEL) {
    // No separate worker on Vercel: keep the function alive after replying and process the search there.
    const { waitUntil } = require("@vercel/functions");
    waitUntil(processJob(job.id, { deadline: Date.now() + 240_000, concurrency: 5 }).catch((e) => console.error(e)));
    return res.status(202).json({ id: job.id, status: job.status, total: job.total, done: 0 });
  }
  try {
    await Promise.race([getQueue().add("find", { jobId: job.id }, { jobId: `find-${job.id}` }), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 5000))]);
  } catch {
    await prisma.job.update({ where: { id: job.id }, data: { status: "FAILED", error: "Queue unavailable" } });
    return res.status(503).json({ error: "The job queue is unavailable. Check that Redis is running." });
  }
  res.status(202).json({ id: job.id, status: job.status, total: job.total, done: 0 });
});

router.get("/jobs", async (req, res) =>
  res.json(await prisma.job.findMany({ where: { userId: req.user.id }, orderBy: { id: "desc" }, take: 20, select: { id: true, status: true, total: true, done: true, createdAt: true } })));

router.get("/jobs/:id", async (req, res) => {
  const job = await prisma.job.findFirst({ where: { id: +req.params.id || 0, userId: req.user.id } });
  if (!job) return res.status(404).json({ error: "Job not found." });
  if (ON_VERCEL && ["QUEUED", "RUNNING"].includes(job.status) && Date.now() - job.createdAt.getTime() > 6 * 60_000) {
    job.status = "FAILED"; job.error = "The search timed out. Please run it again.";
    await prisma.job.update({ where: { id: job.id }, data: { status: job.status, error: job.error } });
  }
  let workerOnline = true;
  if (job.status === "QUEUED" && !ON_VERCEL) { try { workerOnline = (await getQueue().getWorkers()).length > 0; } catch { workerOnline = false; } }
  res.json({ id: job.id, status: job.status, total: job.total, done: job.done, results: job.results || [], error: job.error, workerOnline });
});
module.exports = router;
