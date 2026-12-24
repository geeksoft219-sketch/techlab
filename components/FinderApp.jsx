"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "./AuthProvider";

const save = (name, text, type) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
};
const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
const TYPES = [["domain", "Domain emails", "@yourwebsite.com"], ["free", "Gmail / Hotmail / Yahoo", "Free providers"], ["all", "Both", "Everything found"]];

export default function FinderApp() {
  const { user, limits, refresh } = useAuth();
  const [text, setText] = useState("");
  const [priority, setPriority] = useState(["info", "contact", "sales", "hello", "support"]);
  const [newP, setNewP] = useState("");
  const [mode, setMode] = useState("multiple");
  const [emailType, setEmailType] = useState("all");
  const [job, setJob] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [secs, setSecs] = useState(0);
  const timer = useRef();

  const sites = useMemo(() => new Set(text.split(/[\s,]+/).filter((s) => s.includes(".")).map((s) => s.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0].toLowerCase())), [text]);
  const max = limits ? limits.inputsPerSearch : 20;
  const running = job && (job.status === "QUEUED" || job.status === "RUNNING");
  const active = busy || running;

  useEffect(() => {
    if (!running) return;
    timer.current = setInterval(async () => {
      try {
        const j = await api("/api/finder/jobs/" + job.id); setJob(j);
        if (j.status === "DONE" || j.status === "FAILED") { clearInterval(timer.current); refresh(); }
      } catch (e) { clearInterval(timer.current); setErr(e.message); }
    }, 1500);
    return () => clearInterval(timer.current);
  }, [running, job && job.id, refresh]);

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [active]);

  async function start() {
    setErr(""); setSecs(0); setBusy(true);
    setJob({ status: "STARTING", total: sites.size, done: 0, results: [] }); // progress shows instantly
    try { setJob(await api("/api/finder/jobs", { method: "POST", body: { urls: text.split(/[\s,]+/).filter(Boolean), mode, emailType, priority } })); }
    catch (e) { setErr(e.message); setJob(null); }
    setBusy(false);
  }
  const move = (i, d) => setPriority((p) => { const n = [...p]; const j = i + d; if (j < 0 || j >= n.length) return p; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const rows = (job && job.results) || [];
  const finished = job && (job.status === "DONE" || job.status === "FAILED");
  const pct = !job ? 0 : job.status === "DONE" ? 100 : job.total ? Math.round((job.done / job.total) * 100) : 0;
  const stage = !job ? "" : job.status === "STARTING" ? "Sending your websites..."
    : job.status === "QUEUED" ? (job.workerOnline === false ? "Waiting, but no background worker is running." : "In the queue, starting shortly...")
    : job.status === "RUNNING" ? `Reading websites ${job.done}/${job.total}...` : job.status === "DONE" ? "Finished" : "Failed";
  const exportCsv = () => save("emails.csv", ["website,name,emails,phones,socials,technology,status", ...rows.map((r) => [r.website, r.name || "", r.emails.join("; "), r.phones.join("; "), r.socials.join("; "), (r.tech || []).join("; "), r.status === "ok" ? "ok" : r.error].map(q).join(","))].join("\n"), "text/csv");

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-line bg-white p-6 shadow-xl shadow-navy/5 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-2 flex items-end justify-between"><label htmlFor="sites" className="font-semibold text-navy">Websites</label>
              <span className={`text-xs font-medium transition-colors ${sites.size > max ? "text-red-600" : "text-muted"}`}>{sites.size}/{max} unique</span></div>
            <textarea id="sites" rows={9} value={text} onChange={(e) => setText(e.target.value)} disabled={active} placeholder={"example.com\nanother-site.com"} className="input font-mono" />
            <p className="mt-2 text-xs text-muted">One domain or URL per line. Only public pages are read.</p>
          </div>
          <div className="space-y-6">
            <div>
              <p className="mb-2 font-semibold text-navy">Email type</p>
              <div className="space-y-1.5">
                {TYPES.map(([v, l, d]) => (
                  <button key={v} type="button" onClick={() => setEmailType(v)} aria-pressed={emailType === v}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-all duration-300 ${emailType === v ? "border-navy bg-navy text-white shadow-lg shadow-navy/20" : "border-line hover:border-gold hover:bg-mist"}`}>
                    <span className="font-semibold">{l}</span><span className={`text-xs ${emailType === v ? "text-white/70" : "text-muted"}`}>{d}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-semibold text-navy">Email priority</p>
              <ul className="space-y-1.5">
                {priority.map((p, i) => (
                  <li key={p} className="flex items-center gap-2 rounded-lg bg-mist px-3 py-1.5 text-sm transition-all duration-200 hover:bg-line">
                    <span className="w-5 text-xs text-muted">{i + 1}</span><span className="flex-1 font-medium">{p}@</span>
                    <button aria-label={`Move ${p} up`} onClick={() => move(i, -1)} className="px-1 text-muted transition hover:text-navy">↑</button>
                    <button aria-label={`Move ${p} down`} onClick={() => move(i, 1)} className="px-1 text-muted transition hover:text-navy">↓</button>
                    <button aria-label={`Remove ${p}`} onClick={() => setPriority(priority.filter((x) => x !== p))} className="px-1 text-muted transition hover:text-red-600">×</button>
                  </li>
                ))}
              </ul>
              <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = newP.trim().toLowerCase(); if (v && !priority.includes(v)) setPriority([...priority, v]); setNewP(""); }}>
                <input value={newP} onChange={(e) => setNewP(e.target.value)} placeholder="Add a prefix, e.g. admin" className="input !py-2" /><button className="btn-navy !py-2">Add</button>
              </form>
            </div>
            <div>
              <p className="mb-2 font-semibold text-navy">Addresses to keep per website</p>
              <div className="grid grid-cols-2 rounded-xl bg-mist p-1 text-sm font-semibold">
                {[["single", "Best one"], ["multiple", "All found"]].map(([v, l]) => (
                  <button key={v} onClick={() => setMode(v)} className={`rounded-lg py-2 transition-all duration-300 ${mode === v ? "bg-navy text-white shadow" : "text-muted hover:text-navy"}`}>{l}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
        {err && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {user ? (
            <button onClick={start} disabled={active || !sites.size || sites.size > max} className="btn-gold min-w-44">
              {active && <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".25" strokeWidth="4" /><path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>}
              {active ? "Extracting..." : "Extract emails"}
            </button>
          ) : <Link href="/register?redirect=/tools/web-email-finder" className="btn-gold">Register for free credits</Link>}
          <button onClick={() => { setText(""); setJob(null); setErr(""); }} disabled={active} className="btn text-muted hover:bg-mist">Reset</button>
          {user && <span className="text-sm text-muted">{limits && limits.unlimited ? "Unlimited plan active" : `${user.credits} credits left, 1 per website`}</span>}
        </div>
      </div>

      {job && (
        <div className="rounded-3xl border border-line bg-white p-6 shadow-xl shadow-navy/5 animate-rowIn sm:p-8" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-navy">{stage}</p>
              <p className="text-xs text-muted">{pct}% · {job.done}/{job.total} websites{!finished && ` · ${secs}s`}</p>
            </div>
            {rows.length > 0 && <div className="flex gap-2 text-sm">
              <button onClick={exportCsv} className="btn-navy !px-4 !py-2">CSV</button>
              <button onClick={() => save("emails.json", JSON.stringify(rows, null, 2), "application/json")} className="btn-navy !px-4 !py-2">JSON</button>
              <button onClick={() => save("emails.txt", [...new Set(rows.flatMap((r) => r.emails))].join("\n"), "text/plain")} className="btn-navy !px-4 !py-2">TXT</button>
            </div>}
          </div>
          <div className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-gold transition-all duration-700" style={{ width: `${pct}%` }} />
            {!finished && pct < 100 && <div className="bar-indeterminate absolute inset-y-0 left-0 rounded-full bg-gold/60" />}
          </div>
          {job.status === "QUEUED" && job.workerOnline === false && (
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">The background worker is offline. Start the API with RUN_WORKER=true or run <code>npm run worker</code> in the server folder, and make sure Redis is running.</p>
          )}
          {job.error && <p className="mt-4 text-sm text-red-600">{job.error}</p>}
          {rows.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs text-muted"><tr><th className="pb-2">Website</th><th>Emails</th><th>Phones</th><th>Social</th><th>Technology</th></tr></thead>
                <tbody>{rows.map((r) => (
                  <tr key={r.website} className="animate-rowIn border-t border-line align-top transition-colors hover:bg-mist">
                    <td className="py-3 pr-3"><b className="text-navy">{r.name || r.website}</b><span className="block text-xs text-muted">{r.website}</span></td>
                    {r.status === "ok" ? <>
                      <td className="pr-3">{r.emails.length ? r.emails.map((e) => <span key={e} className="block">{e}</span>) : <span className="text-muted">None found for this email type</span>}</td>
                      <td className="pr-3">{r.phones.join(", ") || "-"}</td><td className="pr-3">{r.socials.length || "-"}</td><td>{(r.tech || []).join(", ") || "-"}</td>
                    </> : <td colSpan={4} className="text-red-600">{r.error}</td>}
                  </tr>))}</tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
