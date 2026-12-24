const prisma = require("../db");
const { extractSite } = require("./extractor");
const { planState } = require("./subscription");

// Shared by the BullMQ worker (own server) and the Vercel function.
async function processJob(jobId, { deadline = Infinity, concurrency = 3 } = {}) {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "QUEUED") return;
  await prisma.job.update({ where: { id: job.id }, data: { status: "RUNNING" } });
  const results = [];
  try {
    for (let i = 0; i < job.input.length; i += concurrency) {
      if (Date.now() > deadline) {
        job.input.slice(i).forEach((u) => results.push({ website: u, status: "error", error: "Skipped: time limit reached. Search these again.", emails: [], phones: [], socials: [], tech: [] }));
        break;
      }
      results.push(...(await Promise.all(job.input.slice(i, i + concurrency).map((u) => extractSite(u, job.options)))));
      await prisma.job.update({ where: { id: job.id }, data: { done: results.length, results } });
    }
    const { unlimited } = await planState(job.userId);
    const ok = results.filter((r) => r.status === "ok").length;
    if (!unlimited && ok) {
      const u = await prisma.user.findUnique({ where: { id: job.userId } });
      await prisma.user.update({ where: { id: u.id }, data: { credits: Math.max(0, u.credits - ok) } });
    }
    await prisma.job.update({ where: { id: job.id }, data: { status: "DONE", done: results.length, results } });
  } catch (e) {
    await prisma.job.update({ where: { id: job.id }, data: { status: "FAILED", error: e.message.slice(0, 500) } });
  }
}
module.exports = { processJob };
