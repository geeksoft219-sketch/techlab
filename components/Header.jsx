"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GROUPS, SITE, TOOLS } from "@/lib/site";
import AuthNav from "./AuthNav";

export function Logo({ light }) {
  return (
    <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-navy text-gold">T</span>
      <span className={`text-xl ${light ? "text-white" : "text-navy"}`}>{SITE.name}</span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <header className={`sticky top-0 z-50 bg-white/70 backdrop-blur-xl transition-shadow duration-300 ${scrolled ? "shadow-md shadow-navy/10" : "border-b border-line"}`}>
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          <div className="group relative">
            <button className="rounded-lg px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist">Tools ▾</button>
            <div className="invisible absolute left-1/2 top-full w-[640px] -translate-x-1/2 translate-y-2 rounded-2xl border border-line bg-white p-5 opacity-0 shadow-2xl shadow-navy/15 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <div className="grid grid-cols-2 gap-6">
                {GROUPS.map((g) => (
                  <div key={g}>
                    <p className="mb-2 text-xs font-semibold text-muted">{g}</p>
                    {TOOLS.filter((t) => t.group === g).map((t) => (
                      <Link key={t.slug} href={`/tools/${t.slug}`} className="block rounded-lg px-3 py-2 transition-colors hover:bg-mist">
                        <span className="flex items-center gap-2 text-sm font-semibold text-navy">{t.name}
                          {t.badge && <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-ink">{t.badge}</span>}
                        </span>
                        <span className="text-xs text-muted">{t.desc}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <Link href="/#how" className="rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-mist">How it works</Link>
          <Link href="/contact" className="rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-mist">Contact</Link>
        </nav>
        <AuthNav />
        <button className="grid h-10 w-10 place-items-center rounded-lg hover:bg-mist lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="relative block h-3 w-5">
            <span className={`absolute left-0 h-0.5 w-5 bg-navy transition-all duration-300 ${open ? "top-1/2 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 top-1/2 h-0.5 w-5 bg-navy transition-opacity duration-300 ${open ? "opacity-0" : ""}`} />
            <span className={`absolute left-0 h-0.5 w-5 bg-navy transition-all duration-300 ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
          </span>
        </button>
      </div>
      <div className={`grid overflow-hidden border-t border-line bg-white transition-all duration-300 lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr] border-transparent"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="container-x space-y-1 py-4" onClick={() => setOpen(false)}>
            {TOOLS.map((t) => <Link key={t.slug} href={`/tools/${t.slug}`} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-mist">{t.name}</Link>)}
            <Link href="/contact" className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-mist">Contact</Link>
            <AuthNav mobile />
          </div>
        </div>
      </div>
    </header>
  );
}
