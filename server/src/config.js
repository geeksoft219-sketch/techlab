require("dotenv").config();
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set. Add it in server/.env locally, or in the Vercel project's Environment Variables and redeploy.");
if (!/^mysql:\/\//.test(databaseUrl)) throw new Error("DATABASE_URL must be a mysql:// connection string (mysql://USER:PASSWORD@HOST:3306/DATABASE). It cannot reference another variable.");
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) throw new Error("Set JWT_SECRET (16+ chars) in server/.env");
module.exports = {
  port: +process.env.PORT || 4000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  jwtSecret: process.env.JWT_SECRET,
  redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  rzKeyId: process.env.RAZORPAY_KEY_ID, rzSecret: process.env.RAZORPAY_KEY_SECRET, rzWebhook: process.env.RAZORPAY_WEBHOOK_SECRET,
  freeCredits: +process.env.FREE_CREDITS || 100,
  freeInputs: +process.env.FREE_INPUTS_PER_SEARCH || 20,
};
