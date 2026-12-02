import { PlatformClient, type AgencyRow } from "@/components/platform/platform-client";
import { prisma } from "@/lib/db";

export default async function PlatformPage() {
  const agencies = await prisma.agency.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { properties: true, leads: true, users: true } },
    },
  });

  const rows: AgencyRow[] = agencies.map((agency) => ({
    id: agency.id,
    name: agency.name,
    slug: agency.slug,
    domain: agency.domain,
    active: agency.active,
    properties: agency._count.properties,
    leads: agency._count.leads,
    users: agency._count.users,
    createdAt: agency.createdAt.toISOString(),
  }));

  return (
    <>
      <div className="mb-7">
        <p className="text-[11px] font-bold uppercase tracking-[.18em] text-label-3">Plataforma</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-label">Visão geral</h1>
        <p className="mt-1.5 text-sm text-label-2">Cadastre imobiliárias e acompanhe cada instalação isolada.</p>
      </div>
      <PlatformClient rows={rows} />
    </>
  );
}
