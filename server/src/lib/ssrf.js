const dns = require("dns").promises;
const net = require("net");

function isPrivate(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  const l = ip.toLowerCase();
  return l === "::1" || l === "::" || /^f[cd]/.test(l) || l.startsWith("fe80") || (l.startsWith("::ffff:") && isPrivate(l.slice(7)));
}

// Blocks localhost, private networks and cloud metadata addresses.
async function assertPublicUrl(u) {
  const url = new URL(u);
  if (!/^https?:$/.test(url.protocol)) throw new Error("Only http and https links are allowed");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true })).map((a) => a.address);
  if (!ips.length || ips.some(isPrivate)) throw new Error("This address is not allowed");
}
module.exports = { assertPublicUrl };
