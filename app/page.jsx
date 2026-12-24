import Link from "next/link";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";
import Spot from "@/components/Spot";
import { TOOLS, SITE } from "@/lib/site";

const ROWS = [["sales@northwind.example", "verified"], ["hello@brightlabs.example", "verified"], ["team@orbit.example", "found"], ["+00 000 000 0000", "phone"]];
const STEPS = [["Create your account", "Sign up in under a minute and get free credits."], ["Add websites", "Paste domains. We read the public pages for contacts."], ["Review results", "See emails, phones, socials and the tech each site uses."], ["Export and reach out", "Download CSV, JSON or TXT for your campaigns."]];
const REVIEWS = [["Sample customer", "Agency founder", "Replace this with a real testimonial. It scrolls on its own and pauses on hover."], ["Sample customer", "Sales lead", "Replace this with a real testimonial from a happy customer."], ["Sample customer", "Freelancer", "Replace this with a real testimonial about your product."]];

export default function Home() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <div className="grid-bg absolute inset-0 -z-10" />
        <div className="absolute -left-32 top-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-royal blur-3xl animate-aurora" />
        <div className="absolute -right-24 bottom-0 -z-10 h-96 w-96 rounded-full bg-gold/25 blur-3xl animate-aurora [animation-delay:-7s]" />
        <div className="container-x grid items-center gap-14 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-32">
          <div>
            <Reveal><span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium">
              <span className="relative flex h-2 w-2"><span className="absolute h-full w-full rounded-full bg-gold animate-ping2" /><span className="h-2 w-2 rounded-full bg-gold" /></span>Free credits for every new account</span></Reveal>
            <Reveal delay={100}><h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">Every website is a <span className="gradient-text animate-gradient">contact list</span>.</h1></Reveal>
            <Reveal delay={200}><p className="mt-6 max-w-xl text-lg text-white/70">Paste a list of domains and get emails, phone numbers, socials and tech stack back in minutes. Then verify and reach out.</p></Reveal>
            <Reveal delay={300} className="mt-9 flex flex-wrap gap-3">
              <Link href="/tools/web-email-finder" className="btn-gold">Try Web Email Finder</Link>
              <a href="#tools" className="btn-ghost">Explore all tools</a>
            </Reveal>
          </div>
          <Reveal delay={250}>
            <div className="glass rounded-3xl p-5 shadow-2xl shadow-black/30 transition-transform duration-700 hover:[transform:perspective(1000px)_rotateY(-6deg)_rotateX(3deg)]">
              <div className="mb-4 flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-white/30" /><i className="h-2.5 w-2.5 rounded-full bg-white/30" /><i className="h-2.5 w-2.5 rounded-full bg-gold" /><span className="ml-3 text-xs text-white/50">Extracting 4 websites</span></div>
              {ROWS.map(([v, t], i) => (
                <div key={v} style={{ animationDelay: `${600 + i * 450}ms` }} className="mb-2 flex animate-rowIn items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-sm transition-colors hover:bg-white/20">
                  <span>{v}</span><span className="rounded-md bg-gold px-2 py-0.5 text-xs font-bold text-ink">{t}</span>
                </div>
              ))}
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-3/4 rounded-full bg-gold animate-pulse" /></div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-line bg-mist">
        <div className="container-x grid gap-8 py-12 text-center sm:grid-cols-3">
          {[[5000, "+", "Websites read every day"], [98, "%", "Contact pages covered"], [24, "/7", "Always-on processing"]].map(([n, s, l], i) => (
            <Reveal key={l} delay={i * 100}><p className="text-4xl font-extrabold text-navy"><Counter to={n} suffix={s} /></p><p className="mt-1 text-sm text-muted">{l}</p></Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-24">
        <Reveal><h2 className="max-w-2xl text-3xl font-bold tracking-tight text-navy sm:text-5xl">Find, verify and reach customers in one place.</h2></Reveal>
        <div className="mt-14 grid auto-rows-[200px] gap-5 md:grid-cols-4">
          <Reveal className="md:col-span-2 md:row-span-2"><Spot className="flex h-full flex-col justify-end !bg-gradient-to-br !from-navy !to-ink text-white"><h3 className="text-2xl font-bold">Real browser reading</h3><p className="mt-2 max-w-sm text-sm text-white/70">Pages that need JavaScript are rendered in a real browser, so content that loads late is still read.</p></Spot></Reveal>
          <Reveal delay={100} className="md:col-span-2"><Spot className="h-full"><h3 className="text-lg font-bold text-navy">Priority and filtering</h3><p className="mt-2 text-sm text-muted">Put sales@ or info@ first and keep only the best address per site, or keep them all.</p></Spot></Reveal>
          <Reveal delay={150}><Spot className="h-full"><h3 className="font-bold text-navy">Phones and socials</h3><p className="mt-2 text-sm text-muted">Phone numbers and profile links come along with every result.</p></Spot></Reveal>
          <Reveal delay={200}><Spot className="h-full"><h3 className="font-bold text-navy">Tech detection</h3><p className="mt-2 text-sm text-muted">See which CMS and frameworks each site runs on.</p></Spot></Reveal>
          <Reveal delay={100} className="md:col-span-4"><Spot className="h-full !bg-mist"><h3 className="text-lg font-bold text-navy">Export anywhere</h3><p className="mt-2 max-w-xl text-sm text-muted">Download results as CSV, JSON or TXT and move straight into your email or CRM tools.</p></Spot></Reveal>
        </div>
      </section>

      <section id="tools" className="bg-mist py-24">
        <div className="container-x">
          <Reveal><h2 className="text-3xl font-bold tracking-tight text-navy sm:text-5xl">Every tool to grow your pipeline.</h2></Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((t, i) => (
              <Reveal key={t.slug} delay={(i % 4) * 80}>
                <Spot href={`/tools/${t.slug}`} className="group block h-full">
                  <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-navy font-bold text-gold transition-all duration-500 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-gold group-hover:text-ink">{t.name[0]}</div>
                  <h3 className="flex items-center gap-2 font-semibold text-navy">{t.name}{t.badge && <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-ink">{t.badge}</span>}</h3>
                  <p className="mt-1 text-sm text-muted">{t.desc}</p>
                  <span className="mt-4 inline-block text-sm font-semibold text-royal transition-transform duration-300 group-hover:translate-x-1.5">{t.live ? "Open tool" : "Coming soon"}</span>
                </Spot>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="container-x py-24">
        <Reveal><h2 className="text-3xl font-bold tracking-tight text-navy sm:text-5xl">From website to contact in four steps.</h2></Reveal>
        <ol className="mt-14 grid gap-8 md:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 120} className="group relative border-t-2 border-line pt-6 transition-colors duration-500 hover:border-gold">
              <span className="absolute -top-px left-0 h-0.5 w-0 bg-gold transition-all duration-700 group-hover:w-full" />
              <span className="text-sm font-bold text-gold">Step {i + 1}</span><h3 className="mt-1 font-semibold text-navy">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="overflow-hidden bg-mist py-24">
        <div className="container-x"><Reveal><h2 className="text-3xl font-bold tracking-tight text-navy sm:text-5xl">Loved by growing teams.</h2></Reveal></div>
        <div className="mt-12 flex w-max animate-marquee gap-5 hover:[animation-play-state:paused]">
          {[...REVIEWS, ...REVIEWS, ...REVIEWS, ...REVIEWS].map(([n, r, q], i) => (
            <figure key={i} className="w-80 shrink-0 rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <blockquote className="text-sm leading-relaxed">{q}</blockquote><figcaption className="mt-4 text-sm"><b className="text-navy">{n}</b><span className="block text-muted">{r}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container-x py-24">
        <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy to-ink px-8 py-20 text-center text-white">
          <div className="grid-bg absolute inset-0 -z-10" /><div className="absolute -right-10 -top-10 -z-10 h-64 w-64 rounded-full bg-gold/30 blur-3xl animate-aurora" />
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">Your next customers are one search away.</h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3"><Link href="/register" className="btn-gold">Claim your free credits</Link><a href={SITE.whatsapp} className="btn-ghost">Talk to us</a></div>
        </Reveal>
      </section>
    </>
  );
}
