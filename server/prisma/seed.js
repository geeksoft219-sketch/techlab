// Edit prices (in paise) and limits here, then run: npm run db:seed
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const plans = [
  { code: "starter-day", name: "Starter", period: "DAY", amountPaise: 39900, inputsPerSearch: 100 },
  { code: "pro-month", name: "Professional", period: "MONTH", amountPaise: 499900, inputsPerSearch: 100 },
  { code: "premium-year", name: "Premium", period: "YEAR", amountPaise: 1999900, inputsPerSearch: 200 },
];
(async () => {
  for (const p of plans) await prisma.plan.upsert({ where: { code: p.code }, update: p, create: p });
  console.log("Plans seeded"); await prisma.$disconnect();
})();
