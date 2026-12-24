import FinderApp from "@/components/FinderApp";
import Plans from "@/components/Plans";

export const metadata = { title: "Web Email Finder", description: "Extract emails, phone numbers and social profiles from any website." };

const FAQ = [
  ["How many credits do I get free?", "New accounts start with free credits. Each website that is read successfully uses one credit."],
  ["Which sites can it read?", "Only public web pages. Pages behind a login, search engines and social networks are not supported."],
  ["Will it find every email?", "No tool can promise that. Some sites hide their contact details or block automated visits."],
  ["Can I log in on two devices?", "One session is active per account. The most recent login stays signed in."],
];

export default function Page() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-ink via-navy to-royal py-16 text-white">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-gold/25 blur-3xl animate-aurora" />
        <div className="container-x relative"><h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Web Email Finder</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/75">Extract emails, phone numbers, social profiles and technology from any public website.</p></div>
      </section>
      <section className="container-x -mt-8 relative"><FinderApp /></section>
      <Plans />
      <section className="container-x max-w-3xl pb-24">
        <h2 className="mb-6 text-3xl font-bold tracking-tight text-navy">Questions</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b border-line py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-navy transition-colors hover:text-royal">{q}<span className="text-gold transition-transform duration-300 group-open:rotate-45">+</span></summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
