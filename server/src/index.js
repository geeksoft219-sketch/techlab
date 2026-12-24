const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cfg = require("./config");
const payments = require("./routes/payments");

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: cfg.clientUrl.split(",").map((s) => s.trim()) }));
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), payments.webhookHandler);
app.use(express.json({ limit: "100kb" }));
app.use("/api", rateLimit({ windowMs: 60_000, max: 120 }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60_000, max: 30 }), require("./routes/auth"));
app.use("/api/payments", payments);
app.use("/api/admin", require("./routes/admin"));
app.use("/api/finder", require("./routes/finder"));
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: "Something went wrong. Please try again." }); });
if (!process.env.VERCEL) {
  app.listen(cfg.port, () => console.log(`API on http://localhost:${cfg.port}`));
  // Runs the background worker inside the API unless RUN_WORKER=false (then run `npm run worker` separately).
  if (process.env.RUN_WORKER !== "false") require("./worker").startWorker();
}
module.exports = app; // Vercel uses this export