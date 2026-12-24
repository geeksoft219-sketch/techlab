"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import PasswordInput from "./PasswordInput";

export default function AuthForm({ mode }) {
  const reg = mode === "register";
  const router = useRouter();
  const { login, register, user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    setErr(""); setBusy(true);
    try {
      await (reg ? register(f) : login(f)); // the effect above redirects once the user is set
    } catch (x) { setErr(x.message); setBusy(false); }
  }
  useEffect(() => {
    if (loading || !user) return;
    const next = new URLSearchParams(window.location.search).get("redirect");
    router.replace(next && next.startsWith("/") ? next : user.role === "ADMIN" ? "/admin" : "/dashboard");
  }, [loading, user, router]);
  if (loading || user) return <div className="min-h-[75vh] bg-ink" />;

  return (
    <div className="relative grid min-h-[75vh] place-items-center overflow-hidden bg-gradient-to-br from-ink via-navy to-royal px-5 py-16">
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-gold/25 blur-3xl animate-aurora" />
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <form onSubmit={submit} className="glass relative w-full max-w-md space-y-4 rounded-3xl p-8 text-white shadow-2xl animate-rowIn">
        <h1 className="text-2xl font-bold">{reg ? "Create your account" : "Welcome back"}</h1>
        {reg && <p className="text-sm text-white/70">You get free credits to try the Web Email Finder.</p>}
        {reg && <input name="name" required minLength={2} placeholder="Full name" className="input !border-white/20 !bg-white/10 text-white placeholder:text-white/50" />}
        <input name="email" type="email" required placeholder="Email" className="input !border-white/20 !bg-white/10 text-white placeholder:text-white/50" />
        <PasswordInput name="password" required minLength={reg ? 8 : 1} placeholder={reg ? "Password (8+ characters)" : "Password"} autoComplete={reg ? "new-password" : "current-password"} className="input !border-white/20 !bg-white/10 text-white placeholder:text-white/50" />
        {err && <p role="alert" className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-100">{err}</p>}
        <button disabled={busy} className="btn-gold w-full">{busy ? "Please wait..." : reg ? "Register" : "Login"}</button>
        <p className="text-center text-sm text-white/70">{reg ? "Already registered?" : "New here?"} <Link className="font-semibold text-gold hover:underline" href={reg ? "/login" : "/register"}>{reg ? "Login" : "Register"}</Link></p>
      </form>
    </div>
  );
}
