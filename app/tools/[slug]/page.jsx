import { notFound } from "next/navigation";
import ToolRunner from "@/components/ToolRunner";
import { TOOLS } from "@/lib/site";

export const generateStaticParams = () => TOOLS.map((t) => ({ slug: t.slug }));

export default function ToolPage({ params }) {
  const tool = TOOLS.find((t) => t.slug === params.slug);
  if (!tool) notFound();
  return (
    <>
      <section className="bg-gradient-to-br from-ink to-navy py-14 text-white">
        <div className="container-x"><h1 className="text-3xl font-bold sm:text-4xl">{tool.name}</h1><p className="mt-2 text-white/70">{tool.desc}</p></div>
      </section>
      <section className="container-x max-w-3xl py-12"><ToolRunner slug={tool.slug} /></section>
    </>
  );
}
