"use client";
import Link from "next/link";
import { useState } from "react";
import { GROUPS, SITE, TOOLS } from "@/lib/site";
import { Logo } from "./Header";

export default function Footer() {
  const [done, setDone] = useState(false);
  return (
    <footer className="bg-ink text-white/80">
      <div className="container-x grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm text-white/60">Find leads, verify them and reach every customer by email or WhatsApp.</p>
        </div>
        {GROUPS.map((g) => (
          <div key={g}>
            <h3 className="mb-3 text-sm font-semibold text-white">{g}</h3>
            <ul className="space-y-2 text-sm">
              {TOOLS.filter((t) => t.group === g).map((t) => (
                <li key={t.slug}><Link className="transition-colors hover:text-gold" href={`/tools/${t.slug}`}>{t.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Stay updated</h3>
          {done ? <p className="text-sm text-gold">Thanks, you are subscribed.</p> : (
            <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="flex gap-2">
              <input required type="email" placeholder="you@email.com" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none transition focus:border-gold" />
              <button className="rounded-lg bg-gold px-4 text-sm font-semibold text-ink transition hover:brightness-110">Subscribe</button>
            </form>
          )}
          <p className="mt-4 text-sm text-white/60">{SITE.email}<br />{SITE.phone}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col justify-between gap-2 py-5 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p>Privacy · Terms · Cookies</p>
        </div>
      </div>
    </footer>
  );
}
