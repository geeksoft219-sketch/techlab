const { Worker } = require("bullmq");
const prisma = require("./db");
const { connection, finderQueue } = require("./queue");
const { processJob } = require("./lib/processJob");

function startWorker() {
  const w = new Worker("finder", ({ data }) => processJob(data.jobId), { connection, concurrency: 2 });
  w.on("error", (e) => console.error("Worker error:", e.message));
  w.on("failed", (j, e) => console.error("Job failed:", j && j.id, e.message));
  // Pick up searches that were saved while no worker was running.
  prisma.job.findMany({ where: { status: "QUEUED" }, select: { id: true } })
    .then((rows) => Promise.all(rows.map((r) => finderQueue.add("find", { jobId: r.id }, { jobId: `find-${r.id}` }))))
    .then((r) => r.length && console.log(`Re-queued ${r.length} waiting search(es)`))
    .catch((e) => console.error("Re-queue failed:", e.message));
  console.log("Finder worker running");
  return w;
}
module.exports = { startWorker };
if (require.main === module) startWorker();
