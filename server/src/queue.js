const { Queue } = require("bullmq");
const IORedis = require("ioredis");
const cfg = require("./config");
const connection = new IORedis(cfg.redisUrl, { maxRetriesPerRequest: null });
connection.on("error", (e) => console.error("Redis:", e.message));
const finderQueue = new Queue("finder", { connection, defaultJobOptions: { attempts: 1, removeOnComplete: 1000, removeOnFail: 1000 } });
module.exports = { connection, finderQueue };
