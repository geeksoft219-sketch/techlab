"use client";
import { useState } from "react";
import { SITE } from "@/lib/site";

export default function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="container-x grid gap-12 py-20 md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-navy">Talk to us</h1>
        <p className="mt-4 text-muted">Questions about a tool or your account? Send a message and we will reply soon.</p>
        <p className="mt-6 text-sm">{SITE.email}<br />{SITE.phone}</p>
      </div>
      {sent ? <p className="rounded-2xl bg-mist p-8 font-semibold text-navy">Message sent. We will be in touch.</p> : (
        <form onSubmit={(e) => { e.preventDefault(); /* TODO: POST to your API */ setSent(true); }} className="space-y-4">
          <input required placeholder="Your name" className="input" />
          <input required type="email" placeholder="Email" className="input" />
          <textarea required rows={5} placeholder="How can we help?" className="input" />
          <button className="btn-gold">Send message</button>
        </form>
      )}
    </div>
  );
}
