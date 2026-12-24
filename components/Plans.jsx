"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "./AuthProvider";
import Reveal from "./Reveal";

const PER = { DAY: "day", MONTH: "month", YEAR: "year" };
const NOTE = { DAY: "Valid for the same calendar day only.", MONTH: "Billed once per month, renew when you need.", YEAR: "Best value for regular use." };

function loadRazorpay() {
  return new Promise((ok, fail) => {
    if (window.Razorpay) return ok();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok; s.onerror = () => fail(new Error("Could not load the payment window."));
    document.body.appendChild(s);
  });
}

export default function Plans() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");
  useEffect(() => { api("/api/payments/plans").then(setPlans).catch(() => setMsg("Plans could not be loaded. Is the API running?")); }, []);

  async function buy(plan) {
    if (!user) return router.push("/login?redirect=/tools/web-email-finder");
    setMsg(""); setBusy(plan.code);
    try {
      const o = await api("/api/payments/order", { method: "POST", body: { planCode: plan.code } });
      await loadRazorpay();
      new window.Razorpay({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: "TechLab", description: o.planName,
        prefill: { name: user.name, email: user.email }, theme: { color: "#0b1f5b" },
        handler: async (r) => {
          try { await api("/api/payments/verify", { method: "POST", body: r }); await refresh(); setMsg("Payment received. Your plan is active."); }
          catch (e) { setMsg(e.message); }
        },
        modal: { ondismiss: () => setBusy("") },
      }).open();
    } catch (e) { setMsg(e.message); }
    setBusy("");
  }
  return (
    <section id="pricing" className="container-x py-20">
      <Reveal><h2 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">Simple, honest pricing.</h2>
        <p className="mt-3 max-w-xl text-muted">Every plan includes unlimited extraction. Pay only for the time window you need.</p></Reveal>
      {msg && <p role="status" className="mt-6 rounded-xl bg-mist px-4 py-3 text-sm font-medium text-navy">{msg}</p>}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {plans.map((p, i) => {
          const hot = p.period === "MONTH";
          return (
            <Reveal key={p.code} delay={i * 100}>
              <div className={`relative h-full rounded-3xl p-8 transition-all duration-500 hover:-translate-y-2 ${hot ? "bg-gradient-to-br from-ink to-royal text-white shadow-2xl shadow-navy/30" : "border border-line bg-white hover:border-gold hover:shadow-2xl hover:shadow-navy/10"}`}>
                {hot && <span className="absolute -top-3 left-8 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">Most popular</span>}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-4 text-4xl font-extrabold">₹{(p.amountPaise / 100).toLocaleString("en-IN")}<span className={`text-base font-medium ${hot ? "text-white/60" : "text-muted"}`}> / {PER[p.period]}</span></p>
                <p className={`mt-2 text-sm ${hot ? "text-white/60" : "text-muted"}`}>{NOTE[p.period]}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {["Unlimited extraction", `${p.inputsPerSearch} websites per search`, "Real-time processing", "Support when you need it"].map((f) => (
                    <li key={f} className="flex gap-2"><span className="text-gold">✓</span>{f}</li>
                  ))}
                </ul>
                <button onClick={() => buy(p)} disabled={!!busy} className={`mt-8 w-full ${hot ? "btn-gold" : "btn-navy"}`}>{busy === p.code ? "Opening payment..." : `Choose ${p.name}`}</button>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
