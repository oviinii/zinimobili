import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { brandStyle } from "@/components/brand";
import { PropertyCard } from "@/components/public/property-card";
import { SearchBar } from "@/components/public/search-bar";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { Badge, EmptyState } from "@/components/ui";
import { prisma } from "@/lib/db";
import { PURPOSE_LABEL, TYPE_LABEL } from "@/lib/format";
import { resolveAgency } from "@/lib/tenant";
import { cn } from "@/lib/utils";

type Search = {
  finalidade?: string;
  tipo?: string;
  cidade?: string;
  quartos?: string;
};

function queryString(params: Search, patch: Partial<Search>) {
  const next = { ...params, ...patch };
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/imoveis?${query}` : "/imoveis";
}

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const agency = await resolveAgency();

  if (!agency) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-3xl font-bold">Nenhuma imobiliária selecionada</h1>
        <Link href="/" className="focus-volt rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white">Voltar ao início</Link>
      </main>
    );
  }

  const purpose = params.finalidade === "RENT" ? "RENT" : params.finalidade === "SALE" ? "SALE" : undefined;
  const type = params.tipo && TYPE_LABEL[params.tipo] ? params.tipo : undefined;
  const city = params.cidade?.trim().slice(0, 80) || undefined;
  const bedrooms = params.quartos && /^[1-4]$/.test(params.quartos) ? Number(params.quartos) : undefined;

  const where: Prisma.PropertyWhereInput = { agencyId: agency.id, status: "PUBLISHED" };
  if (purpose) where.purpose = purpose;
  if (type) where.type = type;
  if (bedrooms) where.bedrooms = { gte: bedrooms };
  if (city) where.OR = [{ city: { contains: city } }, { neighborhood: { contains: city } }];

  const properties = await prisma.property.findMany({
    where,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div style={brandStyle(agency)} className="min-h-dvh">
      <SiteHeader agency={agency} current="/imoveis" />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-label-3">Portfólio da {agency.name}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-label sm:text-4xl">Encontre seu próximo imóvel</h1>
        <p className="mt-2 text-sm text-label-2">Imóveis selecionados e atualizados pela nossa equipe.</p>

        <div className="mt-7"><SearchBar city={city ?? ""} /></div>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-label-2"><SlidersHorizontal size={16} /> Filtros</span>
          {(["SALE", "RENT"] as const).map((value) => (
            <Link
              key={value}
              href={queryString(params, { finalidade: purpose === value ? undefined : value })}
              className={cn("focus-volt rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", purpose === value ? "border-brand bg-brand text-white" : "border-separator bg-surface text-label-2 hover:bg-surface-2")}
            >
              {PURPOSE_LABEL[value]}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-separator" aria-hidden />
          {Object.entries(TYPE_LABEL).map(([value, label]) => (
            <Link
              key={value}
              href={queryString(params, { tipo: type === value ? undefined : value })}
              className={cn("focus-volt rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", type === value ? "border-brand bg-brand text-white" : "border-separator bg-surface text-label-2 hover:bg-surface-2")}
            >
              {label}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-separator" aria-hidden />
          {[1, 2, 3, 4].map((value) => (
            <Link
              key={value}
              href={queryString(params, { quartos: bedrooms === value ? undefined : String(value) })}
              className={cn("focus-volt rounded-full border px-3 py-1.5 text-sm font-medium transition-colors", bedrooms === value ? "border-brand bg-brand text-white" : "border-separator bg-surface text-label-2 hover:bg-surface-2")}
            >
              {value}+ quartos
            </Link>
          ))}
          {(purpose || type || city || bedrooms) ? (
            <Link href="/imoveis" className="focus-volt inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
              <X size={14} /> Limpar filtros
            </Link>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <Badge tone="neutral">{properties.length} {properties.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}</Badge>
          {city ? <span className="text-sm text-label-2">Busca por <strong className="text-label">{city}</strong></span> : null}
        </div>

        {properties.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => <PropertyCard key={property.id} property={property} />)}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="Nenhum imóvel com esses filtros"
              description="Tente ampliar a busca ou fale diretamente com a imobiliária — pode ter algo novo chegando."
              action={<Link href="/contato" className="focus-volt inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white">Falar com a imobiliária</Link>}
            />
          </div>
        )}
      </main>
      <SiteFooter agency={agency} />
    </div>
  );
}
