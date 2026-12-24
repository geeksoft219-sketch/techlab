"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

const money = (p) => `₹${(p / 100).toLocaleString("en-IN")}`;
const date = (d) => new Date(d).toLocaleString();
const TABS = ["Overview", "Users", "Payments", "Searches", "Plans"];

function useData(path) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const load = useCallback(() => { api(path).then((x) => { setD(x); setErr(""); }).catch((e) => setErr(e.message)); }, [path]);
  useEffect(() => { setD(null); load(); }, [load]);
  return { d, err, reload: load };
}

const Badge = ({ children, tone }) => <span className={`rounded px-2 py-0.5 text-xs font-bold ${tone === "good" ? "bg-gold text-ink" : tone === "bad" ? "bg-red-100 text-red-700" : "bg-mist text-navy"}`}>{children}</span>;
const Table = ({ head, children }) => (
  <div className="overflow-x-auto rounded-2xl border border-line"><table className="w-full min-w-[720px] text-left text-sm">
    <thead className="bg-mist text-xs text-muted"><tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-line">{children}</tbody></table></div>
);
const Pager = ({ d, page, setPage }) => d && (
  <div className="mt-4 flex items-center justify-between text-sm text-muted">
    <span>{d.total} total</span>
    <div className="flex items-center gap-2">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-navy !px-4 !py-2">Prev</button>
      <span>{page} / {d.pages}</span>
      <button disabled={page >= d.pages} onClick={() => setPage(page + 1)} className="btn-navy !px-4 !py-2">Next</button>
    </div>
  </div>
);
const Loading = ({ d, err }) => (err ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p> : !d ? <p className="text-sm text-muted">Loading...</p> : null);

function Overview() {
  const { d, err } = useData("/api/admin/stats");
  if (!d) return <Loading d={d} err={err} />;
  const cards = [["Users", d.users], ["New users (7 days)", d.newUsers], ["Active subscribers", d.activeSubscribers], ["Revenue", money(d.revenuePaise)], ["Searches", d.jobs], ["Searches (7 days)", d.jobsWeek]];
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([t, v], i) => (
    <div key={t} className="card animate-rowIn" style={{ animationDelay: `${i * 70}ms` }}><p className="text-sm text-muted">{t}</p><p className="mt-1 text-3xl font-extrabold text-navy">{v}</p></div>))}</div>;
}

function UserRow({ u, plans, me, reload }) {
  const [credits, setCredits] = useState(u.credits);
  const [grant, setGrant] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const run = async (fn) => { setBusy(true); setMsg(""); try { await fn(); await reload(); } catch (e) { setMsg(e.message); } setBusy(false); };
  const patch = (body) => api("/api/admin/users/" + u.id, { method: "PATCH", body });
  const sub = u.subscriptions[0];
  return (
    <tr className="align-top transition-colors hover:bg-mist">
      <td className="px-4 py-3"><b className="text-navy">{u.name}</b><span className="block text-xs text-muted">{u.email}</span>{msg && <span className="block text-xs text-red-600">{msg}</span>}</td>
      <td className="px-4 py-3"><div className="flex gap-1">
        <input type="number" min={0} value={credits} onChange={(e) => setCredits(e.target.value)} className="input !w-24 !py-1.5" aria-label="Credits" />
        <button disabled={busy || +credits === u.credits} onClick={() => run(() => patch({ credits: +credits }))} className="btn-navy !px-3 !py-1.5">Save</button></div></td>
      <td className="px-4 py-3">{sub ? <><b>{sub.plan.name}</b><span className="block text-xs text-muted">to {new Date(sub.endsAt).toLocaleDateString()}</span></> : <span className="text-muted">Free</span>}
        <div className="mt-1 flex gap-1"><select value={grant} onChange={(e) => setGrant(e.target.value)} className="input !w-32 !py-1 text-xs" aria-label="Plan to grant"><option value="">Grant plan</option>{plans.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select>
          <button disabled={busy || !grant} onClick={() => run(async () => { await api(`/api/admin/users/${u.id}/grant`, { method: "POST", body: { planCode: grant } }); setGrant(""); })} className="btn-gold !px-3 !py-1 text-xs">Add</button></div></td>
      <td className="px-4 py-3"><Badge tone={u.blocked ? "bad" : "good"}>{u.blocked ? "Blocked" : "Active"}</Badge> {u.role === "ADMIN" && <Badge>Admin</Badge>}<span className="mt-1 block text-xs text-muted">{new Date(u.createdAt).toLocaleDateString()}</span></td>
      <td className="px-4 py-3"><div className="flex flex-wrap gap-1">
        <button disabled={busy || u.id === me.id} onClick={() => confirm(`${u.blocked ? "Unblock" : "Block"} ${u.email}?`) && run(() => patch({ blocked: !u.blocked }))} className="btn !border !border-line !px-3 !py-1.5 text-xs hover:bg-mist">{u.blocked ? "Unblock" : "Block"}</button>
        <button disabled={busy || u.id === me.id} onClick={() => confirm(`Change role for ${u.email}?`) && run(() => patch({ role: u.role === "ADMIN" ? "USER" : "ADMIN" }))} className="btn !border !border-line !px-3 !py-1.5 text-xs hover:bg-mist">{u.role === "ADMIN" ? "Remove admin" : "Make admin"}</button></div></td>
    </tr>
  );
}

function Users({ me }) {
  const [input, setInput] = useState(""); const [search, setSearch] = useState(""); const [page, setPage] = useState(1);
  const { d, err, reload } = useData(`/api/admin/users?page=${page}&search=${encodeURIComponent(search)}`);
  const plans = useData("/api/admin/plans").d || [];
  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(input.trim()); }} className="mb-4 flex max-w-md gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search name or email" className="input" /><button className="btn-navy">Search</button></form>
      <Loading d={d} err={err} />
      {d && <Table head={["User", "Credits", "Plan", "Status", "Actions"]}>{d.rows.map((u) => <UserRow key={u.id} u={u} plans={plans} me={me} reload={reload} />)}</Table>}
      <Pager d={d} page={page} setPage={setPage} />
    </>
  );
}

function List({ path, head, row }) {
  const [page, setPage] = useState(1);
  const { d, err } = useData(`${path}?page=${page}`);
  return <><Loading d={d} err={err} />{d && <Table head={head}>{d.rows.map(row)}</Table>}<Pager d={d} page={page} setPage={setPage} /></>;
}
const Payments = () => <List path="/api/admin/payments" head={["Date", "User", "Plan", "Amount", "Status", "Order"]} row={(r) => (
  <tr key={r.id} className="transition-colors hover:bg-mist"><td className="px-4 py-3">{date(r.createdAt)}</td><td className="px-4 py-3">{r.email}</td><td className="px-4 py-3">{r.plan}</td><td className="px-4 py-3 font-semibold">{money(r.amountPaise)}</td>
    <td className="px-4 py-3"><Badge tone={r.status === "PAID" ? "good" : r.status === "FAILED" ? "bad" : ""}>{r.status}</Badge></td><td className="px-4 py-3 text-xs text-muted">{r.orderId}</td></tr>)} />;
const Searches = () => <List path="/api/admin/jobs" head={["#", "Date", "User", "Websites", "Status"]} row={(r) => (
  <tr key={r.id} className="transition-colors hover:bg-mist"><td className="px-4 py-3">{r.id}</td><td className="px-4 py-3">{date(r.createdAt)}</td><td className="px-4 py-3">{r.email}</td><td className="px-4 py-3">{r.done}/{r.total}</td>
    <td className="px-4 py-3"><Badge tone={r.status === "DONE" ? "good" : r.status === "FAILED" ? "bad" : ""}>{r.status}</Badge>{r.error && <span className="ml-2 text-xs text-red-600">{r.error}</span>}</td></tr>)} />;

function PlanRow({ p, reload }) {
  const [f, setF] = useState({ name: p.name, price: p.amountPaise / 100, inputs: p.inputsPerSearch, active: p.active });
  const [msg, setMsg] = useState("");
  const save = async () => {
    try { await api("/api/admin/plans/" + p.id, { method: "PATCH", body: { name: f.name, amountPaise: Math.round(+f.price * 100), inputsPerSearch: +f.inputs, active: f.active } }); setMsg("Saved"); reload(); } catch (e) { setMsg(e.message); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  return (
    <tr className="transition-colors hover:bg-mist"><td className="px-4 py-3 text-xs text-muted">{p.code}<span className="block">{p.period}</span></td>
      <td className="px-4 py-3"><input value={f.name} onChange={set("name")} className="input !py-1.5" aria-label="Name" /></td>
      <td className="px-4 py-3"><input type="number" min={1} value={f.price} onChange={set("price")} className="input !w-28 !py-1.5" aria-label="Price in rupees" /></td>
      <td className="px-4 py-3"><input type="number" min={1} value={f.inputs} onChange={set("inputs")} className="input !w-24 !py-1.5" aria-label="Websites per search" /></td>
      <td className="px-4 py-3"><input type="checkbox" checked={f.active} onChange={set("active")} className="h-4 w-4 accent-navy" aria-label="Active" /></td>
      <td className="px-4 py-3"><button onClick={save} className="btn-navy !px-4 !py-1.5">Save</button><span className="ml-2 text-xs text-muted">{msg}</span></td></tr>
  );
}
function Plans() {
  const { d, err, reload } = useData("/api/admin/plans");
  return <><Loading d={d} err={err} />{d && <Table head={["Code", "Name", "Price (₹)", "Websites / search", "Active", ""]}>{d.map((p) => <PlanRow key={p.id} p={p} reload={reload} />)}</Table>}</>;
}

export default function Admin() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState("Overview");
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login?redirect=/admin");
    else if (user.role !== "ADMIN") router.replace("/dashboard");
  }, [loading, user, router]);
  if (!user || user.role !== "ADMIN") return <div className="container-x py-24 text-muted">Loading...</div>;
  return (
    <div className="container-x py-12">
      <h1 className="text-3xl font-bold tracking-tight text-navy">Admin</h1>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${tab === t ? "bg-navy text-white shadow-lg shadow-navy/20" : "bg-mist text-navy hover:bg-line"}`}>{t}</button>)}
      </div>
      <div className="mt-8 animate-rowIn" key={tab}>
        {tab === "Overview" && <Overview />}{tab === "Users" && <Users me={user} />}{tab === "Payments" && <Payments />}{tab === "Searches" && <Searches />}{tab === "Plans" && <Plans />}
      </div>
    </div>
  );
}
