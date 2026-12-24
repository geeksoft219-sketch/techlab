const jwt = require("jsonwebtoken");
const prisma = require("./db");
const cfg = require("./config");

exports.admin = (req, res, next) => (req.user.role === "ADMIN" ? next() : res.status(403).json({ error: "Admin access only." }));

exports.auth = async (req, res, next) => {
  try {
    const p = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), cfg.jwtSecret);
    const user = await prisma.user.findUnique({ where: { id: p.uid } });
    // One active session per account: the latest login wins.
    if (!user || user.blocked || user.sessionId !== p.sid) return res.status(401).json({ error: "Session expired. Please log in again." });
    req.user = user; next();
  } catch { res.status(401).json({ error: "Please log in." }); }
};
