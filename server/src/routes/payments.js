const router = require("express").Router();
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { z } = require("zod");
const prisma = require("../db");
const cfg = require("../config");
const { auth } = require("../middleware");
const { activateOrder } = require("../lib/subscription");

const rz = cfg.rzKeyId ? new Razorpay({ key_id: cfg.rzKeyId, key_secret: cfg.rzSecret }) : null;
const hmac = (secret, data) => crypto.createHmac("sha256", secret).update(data).digest("hex");
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

router.get("/plans", async (_req, res) => res.json(await prisma.plan.findMany({ where: { active: true }, orderBy: { amountPaise: "asc" } })));

router.post("/order", auth, async (req, res) => {
  if (!rz) return res.status(503).json({ error: "Payments are not configured yet." });
  const p = z.object({ planCode: z.string() }).safeParse(req.body);
  const plan = p.success && (await prisma.plan.findFirst({ where: { code: p.data.planCode, active: true } }));
  if (!plan) return res.status(404).json({ error: "Plan not found." });
  const order = await rz.orders.create({ amount: plan.amountPaise, currency: "INR", receipt: `tl_${req.user.id}_${Date.now()}`, notes: { userId: String(req.user.id), plan: plan.code } });
  await prisma.payment.create({ data: { userId: req.user.id, planId: plan.id, orderId: order.id, amountPaise: plan.amountPaise } });
  res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: cfg.rzKeyId, planName: plan.name });
});

router.post("/verify", auth, async (req, res) => {
  const { razorpay_order_id: o, razorpay_payment_id: id, razorpay_signature: sig } = req.body || {};
  if (![o, id, sig].every((v) => typeof v === "string")) return res.status(400).json({ error: "Invalid payment data." });
  const pay = await prisma.payment.findUnique({ where: { orderId: o } });
  if (!pay || pay.userId !== req.user.id) return res.status(404).json({ error: "Order not found." });
  if (!same(hmac(cfg.rzSecret, `${o}|${id}`), sig)) return res.status(400).json({ error: "Payment could not be verified." });
  await activateOrder(o, id);
  res.json({ ok: true });
});

// Razorpay webhook (raw body). Backup in case the browser closes before /verify runs.
router.webhookHandler = async (req, res) => {
  const sig = req.headers["x-razorpay-signature"];
  if (!cfg.rzWebhook || typeof sig !== "string" || !same(hmac(cfg.rzWebhook, req.body), sig)) return res.status(400).end();
  const ev = JSON.parse(req.body.toString());
  const pay = ev.payload && ev.payload.payment && ev.payload.payment.entity;
  if ((ev.event === "payment.captured" || ev.event === "order.paid") && pay) await activateOrder(pay.order_id, pay.id);
  res.json({ ok: true });
};
module.exports = router;
