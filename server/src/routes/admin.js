const router = require("express").Router();
const { z } = require("zod");
const prisma = require("../db");
const { auth, admin } = require("../middleware");
const { endFor } = require("../lib/subscription");

router.use(auth, admin);
const PAGE = 20;
const pg = (req) => { const page = Math.max(1, +req.query.page || 1); return { page, skip: (page - 1) * PAGE, take: PAGE }; };
const wrap = (rows, total, page) => ({ total, page, pages: Math.ceil(total / PAGE) || 1, rows });

router.get("/stats", async (_req, res) => {
  const now = new Date(), week = new Date(Date.now() - 7 * 864e5);
  const [users, newUsers, jobs, jobsWeek, revenue, active] = await Promise.all([
    prisma.user.count(), prisma.user.count({ where: { createdAt: { gte: week } } }),
    prisma.job.count(), prisma.job.count({ where: { createdAt: { gte: week } } }),
    prisma.payment.aggregate({ where: { status: "PAID" }, _sum: { amountPaise: true } }),
    prisma.subscription.findMany({ where: { endsAt: { gt: now } }, distinct: ["userId"], select: { userId: true } }),
  ]);
  res.json({ users, newUsers, jobs, jobsWeek, revenuePaise: revenue._sum.amountPaise || 0, activeSubscribers: active.length });
});

router.get("/users", async (req, res) => {
  const { page, skip, take } = pg(req);
  const s = String(req.query.search || "").trim();
  const where = s ? { OR: [{ email: { contains: s } }, { name: { contains: s } }] } : {};
  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, orderBy: { id: "desc" }, skip, take, select: {
      id: true, email: true, name: true, credits: true, role: true, blocked: true, createdAt: true,
      subscriptions: { where: { endsAt: { gt: new Date() } }, orderBy: { endsAt: "desc" }, take: 1, select: { endsAt: true, plan: { select: { name: true } } } },
    } }),
  ]);
  res.json(wrap(rows, total, page));
});

router.patch("/users/:id", async (req, res) => {
  const id = +req.params.id;
  const p = z.object({ credits: z.number().int().min(0).max(1_000_000).optional(), blocked: z.boolean().optional(), role: z.enum(["USER", "ADMIN"]).optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Invalid values." });
  if (id === req.user.id && (p.data.blocked || p.data.role === "USER")) return res.status(400).json({ error: "You cannot block or demote your own account." });
  const data = { ...p.data };
  if (p.data.blocked) data.sessionId = null; // signs the user out immediately
  try { await prisma.user.update({ where: { id }, data }); res.json({ ok: true }); } catch { res.status(404).json({ error: "User not found." }); }
});

router.post("/users/:id/grant", async (req, res) => {
  const id = +req.params.id;
  const p = z.object({ planCode: z.string() }).safeParse(req.body);
  const plan = p.success && (await prisma.plan.findUnique({ where: { code: p.data.planCode } }));
  if (!plan || !(await prisma.user.findUnique({ where: { id } }))) return res.status(404).json({ error: "User or plan not found." });
  const last = await prisma.subscription.findFirst({ where: { userId: id, endsAt: { gt: new Date() } }, orderBy: { endsAt: "desc" } });
  const startsAt = last ? last.endsAt : new Date();
  await prisma.subscription.create({ data: { userId: id, planId: plan.id, orderId: `admin-${id}-${Date.now()}`, startsAt, endsAt: endFor(plan.period, startsAt, !!last) } });
  res.json({ ok: true });
});

router.get("/payments", async (req, res) => {
  const { page, skip, take } = pg(req);
  const [total, rows] = await Promise.all([prisma.payment.count(), prisma.payment.findMany({ orderBy: { id: "desc" }, skip, take, include: { user: { select: { email: true } }, plan: { select: { name: true } } } })]);
  res.json(wrap(rows.map((r) => ({ id: r.id, email: r.user.email, plan: r.plan.name, amountPaise: r.amountPaise, status: r.status, orderId: r.orderId, createdAt: r.createdAt })), total, page));
});

router.get("/jobs", async (req, res) => {
  const { page, skip, take } = pg(req);
  const [total, rows] = await Promise.all([prisma.job.count(), prisma.job.findMany({ orderBy: { id: "desc" }, skip, take, select: { id: true, status: true, total: true, done: true, error: true, createdAt: true, user: { select: { email: true } } } })]);
  res.json(wrap(rows.map((r) => ({ ...r, email: r.user.email, user: undefined })), total, page));
});

router.get("/plans", async (_req, res) => res.json(await prisma.plan.findMany({ orderBy: { amountPaise: "asc" } })));
router.patch("/plans/:id", async (req, res) => {
  const p = z.object({ name: z.string().min(2).max(40).optional(), amountPaise: z.number().int().min(100).max(10_000_000).optional(), inputsPerSearch: z.number().int().min(1).max(1000).optional(), active: z.boolean().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Invalid values." });
  try { await prisma.plan.update({ where: { id: +req.params.id }, data: p.data }); res.json({ ok: true }); } catch { res.status(404).json({ error: "Plan not found." }); }
});
module.exports = router;
