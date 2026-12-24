const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { z } = require("zod");
const prisma = require("../db");
const cfg = require("../config");
const { auth } = require("../middleware");
const { planState } = require("../lib/subscription");

const pub = (u) => ({ id: u.id, email: u.email, name: u.name, credits: u.credits, role: u.role });
async function session(user) {
  const sid = crypto.randomUUID();
  await prisma.user.update({ where: { id: user.id }, data: { sessionId: sid } });
  return jwt.sign({ uid: user.id, sid }, cfg.jwtSecret, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
  const p = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), password: z.string().min(8).max(100) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: "Enter a name, a valid email and a password of 8+ characters." });
  if (await prisma.user.findUnique({ where: { email: p.data.email } })) return res.status(409).json({ error: "This email is already registered." });
  const user = await prisma.user.create({ data: { name: p.data.name, email: p.data.email, passwordHash: await bcrypt.hash(p.data.password, 12), credits: cfg.freeCredits } });
  res.status(201).json({ token: await session(user), user: pub(user) });
});

router.post("/login", async (req, res) => {
  const p = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) }).safeParse(req.body);
  const user = p.success && (await prisma.user.findUnique({ where: { email: p.data.email } }));
  if (!user || !(await bcrypt.compare(p.data.password, user.passwordHash))) return res.status(401).json({ error: "Email or password is incorrect." });
  if (user.blocked) return res.status(403).json({ error: "This account has been suspended." });
  res.json({ token: await session(user), user: pub(user) });
});

router.get("/me", auth, async (req, res) => {
  const { sub, unlimited, inputsPerSearch } = await planState(req.user.id);
  res.json({ user: pub(req.user), subscription: sub && { plan: sub.plan.name, endsAt: sub.endsAt }, limits: { unlimited, inputsPerSearch } });
});
module.exports = router;
