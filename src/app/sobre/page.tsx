import Link from "next/link";
import { Award, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { brandStyle } from "@/components/brand";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { resolveAgency } from "@/lib/tenant";

export default async function AboutPage() {
  const agency = await resolveAgency();
  if (!agency) return <main className="p-10 text-center"><h1 className="text-2xl font-bold">Imobiliária não encontrada</h1></main>;

  return (
    <div style={brandStyle(agency)} className="min-h-dvh">
      <SiteHeader agency={agency} current="/sobre" />
      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-label-3">Sobre nós</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-label">{agency.name}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-label-2">
          {agency.description || agency.tagline || "Conheça nossa equipe e como podemos ajudar você a encontrar o imóvel ideal."}
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {[
            { icon: HeartHandshake, title: "Atendimento próximo", text: "Cada cliente tem uma história. Ouvimos antes de indicar qualquer imóvel." },
            { icon: ShieldCheck, title: "Transparência", text: "Informações claras sobre preços, documentação e cada etapa da negociação." },
            { icon: Award, title: "Experiência", text: "Anos de mercado e conhecimento da região para orientar sua decisão." },
            { icon: Users, title: "Equipe preparada", text: "Profissionais dedicados a encontrar a melhor opção para o seu momento." },
          ].map((item) => (
            <div key={item.title} className="rounded-group border border-separator bg-surface p-6 shadow-card">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-brand text-volt"><item.icon size={20} /></span>
              <h2 className="mt-4 text-lg font-semibold text-label">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-label-2">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-[26px] bg-brand p-8 text-white sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Vamos conversar?</h2>
          <p className="mt-2 max-w-lg text-sm text-white/60">Conte o que você procura. Estamos prontos para ajudar.</p>
          <Link href="/contato" className="focus-volt mt-6 inline-flex h-11 items-center rounded-full bg-volt px-5 text-sm font-bold text-brand hover:brightness-95">
            Falar com a imobiliária
          </Link>
        </div>
      </main>
      <SiteFooter agency={agency} />
    </div>
  );
}
