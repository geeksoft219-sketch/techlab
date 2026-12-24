const cheerio = require("cheerio");
const { assertPublicUrl } = require("./ssrf");

const UA = "Mozilla/5.0 (compatible; TechLabBot/1.0; +https://techlab.example/bot)";
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
const JUNK = /\.(png|jpe?g|gif|webp|svg|css|js|woff2?)$|^(example|test|sentry|wixpress|u003e)|@(example\.com|sentry\.io|wixpress\.com|domain\.com)$/i;
const SOCIAL = /(facebook|instagram|twitter|x|linkedin|youtube|tiktok|github|pinterest)\.com\//i;
const TECH = [["WordPress", /wp-content|wp-includes/i], ["Shopify", /cdn\.shopify\.com/i], ["Wix", /wixstatic\.com/i], ["Squarespace", /squarespace/i], ["Webflow", /webflow/i], ["Next.js", /_next\//i], ["React", /react/i], ["Bootstrap", /bootstrap/i], ["Tailwind CSS", /tailwind/i], ["Google Analytics", /googletagmanager|google-analytics/i]];

async function fetchHtml(url) {
  let u = url;
  for (let i = 0; i < 4; i++) {
    await assertPublicUrl(u);
    const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(process.env.VERCEL ? 8000 : 12000), headers: { "User-Agent": UA, Accept: "text/html" } });
    const loc = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && loc) { u = new URL(loc, u).href; continue; }
    if (!r.ok) throw new Error("HTTP " + r.status);
    if (!(r.headers.get("content-type") || "").includes("html")) throw new Error("Not an HTML page");
    return { html: (await r.text()).slice(0, 2_000_000), url: u };
  }
  throw new Error("Too many redirects");
}

// Fallback for pages that need JavaScript to show their content.
let browser;
async function renderHtml(url) {
  if (process.env.VERCEL) throw new Error("Browser rendering is not available on this host");
  const { chromium } = require("playwright");
  try { browser = browser || (await chromium.launch({ headless: true })); }
  catch { throw new Error("Browser not installed. Run: npx playwright install chromium"); }
  const ctx = await browser.newContext({ userAgent: UA });
  try {
    const page = await ctx.newPage();
    await page.route("**/*", async (route) => {
      const req = route.request();
      if (["image", "media", "font"].includes(req.resourceType())) return route.abort();
      try { await assertPublicUrl(req.url()); route.continue(); } catch { route.abort(); }
    });
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForTimeout(1500);
    return { html: await page.content(), url: page.url() };
  } finally { await ctx.close(); }
}

function parse(html, base) {
  const $ = cheerio.load(html);
  const emails = new Set(), phones = new Set(), socials = new Set(), links = new Set();
  $("a[href]").each((_, a) => {
    const h = ($(a).attr("href") || "").trim();
    if (/^mailto:/i.test(h)) emails.add(decodeURIComponent(h.slice(7).split("?")[0]).toLowerCase());
    else if (/^tel:/i.test(h)) { const d = h.slice(4).replace(/[^\d+]/g, ""); if (d.replace(/\D/g, "").length >= 8) phones.add(d); }
    else try {
      const u = new URL(h, base);
      if (SOCIAL.test(u.href)) socials.add(u.href.split("?")[0]);
      else if (u.host === new URL(base).host && /contact|about|support|reach|team/i.test(u.pathname + $(a).text())) links.add(u.href.split("#")[0]);
    } catch {}
  });
  const name = $('meta[property="og:site_name"]').attr("content") || $("title").first().text().trim().split(/[|\-–]/)[0].trim();
  const description = $('meta[name="description"]').attr("content") || "";
  const tech = TECH.filter(([, re]) => re.test(html)).map(([n]) => n);
  $("script,style,noscript").remove();
  const text = $("body").text().replace(/\s*[\[\(]\s*at\s*[\]\)]\s*/gi, "@").replace(/\s*[\[\(]\s*dot\s*[\]\)]\s*/gi, ".");
  (text.match(EMAIL) || []).forEach((e) => emails.add(e.toLowerCase()));
  return { emails, phones, socials, links, name, description, tech, textLength: text.length };
}

const FREE = /^(gmail\.com|googlemail\.com|hotmail\.[a-z.]+|outlook\.com|live\.com|yahoo\.[a-z.]+|ymail\.com)$/;
// emailType: "domain" = same domain as the website, "free" = Gmail/Hotmail/Yahoo, "all" = both
function order(emails, hosts, priority, emailType) {
  const bases = hosts.map((h) => h.replace(/^www\./, ""));
  const own = (e) => { const d = e.split("@")[1]; return bases.some((b) => d === b || d.endsWith("." + b) || b.endsWith("." + d)); };
  const rank = (e) => { const l = e.split("@")[0]; const i = priority.findIndex((p) => l === p || l.startsWith(p)); return i < 0 ? 99 : i; };
  let list = [...emails].filter((e) => !JUNK.test(e));
  if (emailType === "domain") list = list.filter(own);
  else if (emailType === "free") list = list.filter((e) => FREE.test(e.split("@")[1]));
  return list.sort((a, b) => rank(a) - rank(b) || (own(a) ? 0 : 1) - (own(b) ? 0 : 1));
}

async function extractSite(url, { mode, priority, emailType = "all" }) {
  const out = { website: url, status: "ok", name: "", description: "", emails: [], phones: [], socials: [], tech: [] };
  try {
    const all = { emails: new Set(), phones: new Set(), socials: new Set(), tech: new Set() };
    const merge = (p) => ["emails", "phones", "socials"].forEach((k) => p[k].forEach((v) => all[k].add(v))) || p.tech.forEach((t) => all.tech.add(t));
    let first, usedBrowser = false, fetchErr;
    try { first = await fetchHtml(url); } catch (e) { if (/not allowed|Only http/.test(e.message)) throw e; first = null; fetchErr = e; }
    let p = first && parse(first.html, first.url);
    if (!p || (!p.emails.size && p.textLength < 300)) {
      try { first = await renderHtml(url); p = parse(first.html, first.url); usedBrowser = true; }
      catch (e) { if (!p) throw fetchErr || e; }
    }
    merge(p); out.name = p.name; out.description = p.description;
    for (const link of [...p.links].slice(0, 4)) {
      try {
        const page = usedBrowser ? await renderHtml(link) : await fetchHtml(link);
        merge(parse(page.html, page.url));
      } catch {}
    }
    let list = order(all.emails, [new URL(first.url).hostname, new URL(url).hostname], priority, emailType);
    if (mode === "single") list = list.slice(0, 1);
    Object.assign(out, { emails: list, phones: [...all.phones].slice(0, 5), socials: [...all.socials].slice(0, 8), tech: [...all.tech] });
  } catch (e) { out.status = "error"; out.error = e.message.slice(0, 120); }
  return out;
}
module.exports = { extractSite };
