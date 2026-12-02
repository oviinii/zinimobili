import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, HeartHandshake, KeyRound, Search, ShieldCheck } from "lucide-react";
import { AgencyBrand, brandStyle } from "@/components/brand";
import { ContactForm } from "@/components/public/contact-form";
import { PropertyCard } from "@/components/public/property-card";
import { SearchBar } from "@/components/public/search-bar";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { EmptyState } from "@/components/ui";
import { prisma } from "@/lib/db";
import { resolveAgency } from "@/lib/tenant";

export default async function HomePage() {
  const agency = await resolveAgency();

  if (!agency) {
    return (
      <main style={brandStyle()} className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
        <AgencyBrand agency={{ ...emptyAgency }} />
        <h1 className="mt-8 text-4xl font-bold tracking-tight text-label">ZinImobili</h1>
        <p className="mt-3 max-w-lg text-label-2">Sites de imobiliárias com identidade Zinbox. Cada imobiliária tem seu domínio, seus imóveis e seu painel.</p>
        <Link href="/plataforma" className="focus-volt mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-press">
          Acessar a plataforma <ArrowRight size={18} />
        </Link>
        <p className="mt-6 text-xs text-label-3">Para ver um site de exemplo: /?ag=imobiliaria-exemplo</p>
      </main>
    );
  }

  const [featured, total, cities] = await Promise.all([
    prisma.property.findMany({
      where: { agencyId: agency.id, status: "PUBLISHED", featured: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.property.count({ where: { agencyId: agency.id, status: "PUBLISHED" } }),
    prisma.property.groupBy({ by: ["city"], where: { agencyId: agency.id, status: "PUBLISHED" } }),
  ]);

  const cards = featured.length > 0
    ? featured
    : await prisma.property.findMany({
        where: { agencyId: agency.id, status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        take: 6,
      });

  return (
    <div style={brandStyle(agency)} className="min-h-dvh">
      <SiteHeader agency={agency} current="/" />

      <section className="relative overflow-hidden bg-brand text-white">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[.13]"
          style={{ backgroundImage: "radial-gradient(var(--volt) 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        />
        <div className="absolute -right-32 -top-40 h-[460px] w-[460px] rounded-full bg-volt/10 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-16 sm:px-6 sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-volt">
            <BadgeCheck size={14} aria-hidden /> {agency.name}
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
            {agency.tagline || "O lugar certo para encontrar seu próximo imóvel."}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
            {agency.description || `Conheça os imóveis disponíveis na ${agency.name}. Atendimento próximo, transparência e escolhas que fazem sentido para você.`}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/imoveis?finalidade=SALE" className="focus-volt inline-flex h-12 items-center gap-2 rounded-full bg-volt px-6 text-sm font-bold text-brand hover:brightness-95">
              Ver imóveis à venda <ArrowRight size={17} />
            </Link>
            <Link href="/imoveis?finalidade=RENT" className="focus-volt inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white hover:bg-white/10">
              Ver imóveis para alugar
            </Link>
          </div>
        </div>
      </section>

      <div className="relative mx-auto -mt-16 max-w-7xl px-4 sm:px-6">
        <SearchBar />
      </div>

      <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-3 divide-x divide-separator rounded-group border border-separator bg-surface py-5 text-center shadow-card">
          <div><strong className="tabular block text-2xl font-bold text-label">{total}</strong><span className="text-xs text-label-3">Imóveis disponíveis</span></div>
          <div><strong className="tabular block text-2xl font-bold text-label">{cities.length}</strong><span className="text-xs text-label-3">Cidades atendidas</span></div>
          <div><strong className="tabular block text-2xl font-bold text-label">15+</strong><span className="text-xs text-label-3">Anos de experiência</span></div>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-label-3">Seleção especial</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-label sm:text-4xl">Imóveis em destaque</h2>
          </div>
          <Link href="/imoveis" className="focus-volt inline-flex items-center gap-1.5 text-sm font-semibold text-label hover:underline">
            Ver todos os imóveis <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.length > 0 ? (
            cards.map((property) => <PropertyCard key={property.id} property={property} />)
          ) : (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyState
                title="Nenhum imóvel publicado ainda"
                description="A imobiliária está preparando seu portfólio. Volte em breve ou fale conosco."
                action={<Link href="/contato" className="focus-volt inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white">Falar com a imobiliária</Link>}
              />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="rounded-[26px] bg-brand px-6 py-12 text-white sm:px-12">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-volt">Como funciona</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Do primeiro clique às chaves na mão</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              { icon: Search, title: "1. Encontre", text: "Use os filtros para achar imóveis que combinam com o seu momento." },
              { icon: KeyRound, title: "2. Conheça", text: "Veja os detalhes, tire dúvidas e agende uma visita com a equipe." },
              { icon: ShieldCheck, title: "3. Negocie", text: "Conte com acompanhamento transparente em todas as etapas." },
            ].map((step) => (
              <div key={step.title}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-volt text-brand"><step.icon size={21} /></span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-brand text-volt"><HeartHandshake size={21} /></span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-label">Fale com a gente</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-label-2">
            Não encontrou o que procurava? Conte o que você precisa. A {agency.name} pode ajudar você a encontrar o imóvel ideal.
          </p>
          <div className="mt-6 space-y-2 text-sm text-label-2">
            {agency.phone ? <p><strong className="text-label">Telefone:</strong> {agency.phone}</p> : null}
            {agency.email ? <p><strong className="text-label">E-mail:</strong> {agency.email}</p> : null}
            {agency.address ? <p><strong className="text-label">Endereço:</strong> {agency.address}</p> : null}
          </div>
          <Link href="/sobre" className="focus-volt mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-label hover:underline">
            <Building2 size={16} /> Conheça a imobiliária
          </Link>
        </div>
        <ContactForm />
      </section>

      <SiteFooter agency={agency} />
    </div>
  );
}

const emptyAgency = {
  id: "", slug: "", name: "ZinImobili", domain: null, tagline: "", description: "", phone: "", email: "",
  whatsapp: "", address: "", logoUrl: "", primary: "#08080D", accent: "#D4FF3F", active: true,
  createdAt: new Date(), updatedAt: new Date(),
};
