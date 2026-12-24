"use client";
import { useState } from "react";

function download(name, text, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

function EmailFinder() {
  const [text, setText] = useState("");
  const [out, setOut] = useState(null);
  const run = () => setOut([...new Set(text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || [])]);
  return (
    <div className="space-y-4">
      <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste any text here..." className="input" />
      <button onClick={run} className="btn-navy">Find emails</button>
      {out && (
        <div className="rounded-xl border border-line p-5">
          <p className="mb-3 text-sm font-semibold text-navy">{out.length} unique email{out.length === 1 ? "" : "s"} found</p>
          <ul className="max-h-60 space-y-1 overflow-auto text-sm">{out.map((m) => <li key={m} className="rounded bg-mist px-3 py-1.5">{m}</li>)}</ul>
          {out.length > 0 && <button onClick={() => download("emails.csv", "email\n" + out.join("\n"), "text/csv")} className="btn-gold mt-4">Download CSV</button>}
        </div>
      )}
    </div>
  );
}

function UrlOpener() {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const run = () => {
    const urls = text.split(/\s+/).filter(Boolean).map((u) => (/^https?:\/\//.test(u) ? u : "https://" + u));
    urls.forEach((u) => window.open(u, "_blank", "noopener"));
    setMsg(urls.length ? `Tried to open ${urls.length} link(s). If some did not open, allow pop-ups for this site.` : "Add at least one link.");
  };
  return (
    <div className="space-y-4">
      <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="One link per line" className="input" />
      <button onClick={run} className="btn-navy">Open all links</button>
      {msg && <p className="text-sm text-muted">{msg}</p>}
    </div>
  );
}

function MergeCsv() {
  const [files, setFiles] = useState([]);
  const [msg, setMsg] = useState("");
  const run = async () => {
    if (!files.length) return setMsg("Choose at least two CSV files.");
    let header = null; const rows = [];
    for (const f of files) {
      const lines = (await f.text()).split(/\r?\n/).filter(Boolean);
      if (!header) header = lines.shift(); else lines.shift();
      rows.push(...lines);
    }
    download("merged.csv", [header, ...rows].join("\n"), "text/csv");
    setMsg(`Merged ${files.length} files into ${rows.length} rows. Files should share the same columns.`);
  };
  return (
    <div className="space-y-4">
      <input type="file" accept=".csv" multiple onChange={(e) => setFiles([...e.target.files])} className="input" />
      <button onClick={run} className="btn-navy">Merge and download</button>
      {msg && <p className="text-sm text-muted">{msg}</p>}
    </div>
  );
}

export default function ToolRunner({ slug }) {
  if (slug === "text-email-finder") return <EmailFinder />;
  if (slug === "url-opener") return <UrlOpener />;
  if (slug === "merge-csv") return <MergeCsv />;
  return <p className="rounded-xl bg-mist p-6 text-sm text-muted">This tool is not built yet. Add its logic in components/ToolRunner.jsx and mark it live in lib/site.js.</p>;
}
