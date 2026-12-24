"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

export default function Dashboard() {
  const { user, subscription, limits, loading } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  useEffect(() => { if (!loading && !user) router.replace("/login?redirect=/dashboard"); }, [loading, user, router]);
  useEffect(() => { if (user) api("/api/finder/jobs").then(setJobs).catch(() => {}); }, [user]);
  if (!user) return <div className="container-x py-24 text-muted">Loading...</div>;

  const stats = [
    ["Credits", user.credits, "Free trial credits left"],
    ["Plan", subscription ? subscription.plan : "Free", subscription ? `Active until ${new Date(subscription.endsAt).toLocaleDateString()}` : "No paid plan active"],
    ["Websites per search", limits.inputsPerSearch, limits.unlimited ? "Unlimited extraction" : "Upgrade for more"],
  ];
  return (
    <div className="container-x py-14">
      <h1 className="text-3xl font-bold tracking-tight text-navy">Hello, {user.name.split(" ")[0]}</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {stats.map(([t, v, s], i) => (
          <div key={t} className="card animate-rowIn" style={{ animationDelay: `${i * 100}ms` }}>
            <p className="text-sm text-muted">{t}</p><p className="mt-1 text-3xl font-extrabold text-navy">{v}</p><p className="mt-1 text-xs text-muted">{s}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex gap-3"><Link href="/tools/web-email-finder" className="btn-gold">Open Web Email Finder</Link><Link href="/tools/web-email-finder#pricing" className="btn-navy">View plans</Link></div>
      <h2 className="mt-14 text-xl font-bold text-navy">Recent searches</h2>
      {jobs.length === 0 ? <p className="mt-3 text-sm text-muted">No searches yet. Run your first one in the Web Email Finder.</p> : (
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {jobs.map((j) => (
            <li key={j.id} className="flex items-center justify-between px-5 py-3 text-sm transition-colors hover:bg-mist">
              <span>Search #{j.id}, {j.total} websites</span>
              <span className="flex items-center gap-4 text-muted">{new Date(j.createdAt).toLocaleString()}
                <b className={`rounded px-2 py-0.5 text-xs ${j.status === "DONE" ? "bg-gold text-ink" : "bg-mist text-navy"}`}>{j.status}</b></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
