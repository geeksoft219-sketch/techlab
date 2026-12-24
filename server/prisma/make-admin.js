// Usage: npm run make-admin -- you@email.com [password]
// Promotes an existing user, or creates the admin when a password (8+ chars) is given.
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();
(async () => {
  const [email, password] = process.argv.slice(2);
  if (!email) { console.log("Usage: npm run make-admin -- <email> [password]"); process.exit(1); }
  const e = email.toLowerCase();
  const u = await prisma.user.findUnique({ where: { email: e } });
  if (u) { await prisma.user.update({ where: { id: u.id }, data: { role: "ADMIN", blocked: false } }); console.log("Promoted " + e + " to admin"); }
  else if (password && password.length >= 8) { await prisma.user.create({ data: { email: e, name: "Admin", passwordHash: await bcrypt.hash(password, 12), role: "ADMIN", credits: 0 } }); console.log("Created admin " + e); }
  else console.log("User not found. Add a password (8+ characters) to create the account.");
  await prisma.$disconnect();
})();
