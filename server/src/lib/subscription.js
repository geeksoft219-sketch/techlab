const prisma = require("../db");
const cfg = require("../config");

async function planState(userId) {
  const sub = await prisma.subscription.findFirst({
    where: { userId, endsAt: { gt: new Date() } }, orderBy: { endsAt: "desc" }, include: { plan: true },
  });
  return { sub, unlimited: !!sub, inputsPerSearch: sub ? sub.plan.inputsPerSearch : cfg.freeInputs };
}

function endFor(period, start, extending) {
  const d = new Date(start);
  if (period === "DAY") { if (extending) d.setDate(d.getDate() + 1); d.setHours(23, 59, 59, 999); }
  else if (period === "MONTH") d.setMonth(d.getMonth() + 1);
  else d.setFullYear(d.getFullYear() + 1);
  return d;
}

// Safe to call twice (verify endpoint + webhook): Subscription.orderId is unique.
async function activateOrder(orderId, rzPaymentId) {
  try {
    await prisma.$transaction(async (tx) => {
      const pay = await tx.payment.findUnique({ where: { orderId }, include: { plan: true } });
      if (!pay || pay.status === "PAID") return;
      const last = await tx.subscription.findFirst({ where: { userId: pay.userId, endsAt: { gt: new Date() } }, orderBy: { endsAt: "desc" } });
      const startsAt = last ? last.endsAt : new Date();
      await tx.payment.update({ where: { orderId }, data: { status: "PAID", paymentId: rzPaymentId } });
      await tx.subscription.create({ data: { userId: pay.userId, planId: pay.planId, orderId, startsAt, endsAt: endFor(pay.plan.period, startsAt, !!last) } });
    });
  } catch (e) { if (e.code !== "P2002") throw e; }
}
module.exports = { planState, activateOrder, endFor };
