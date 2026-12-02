import { AdminPageHeader } from "@/components/admin/shell";
import { LeadsClient, type LeadRow } from "@/components/admin/leads-client";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminLeadsPage() {
  const context = await requireAgencyContext();
  if (!context) return null;

  const leads = await prisma.lead.findMany({
    where: { agencyId: context.agency.id },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { property: { select: { title: true, slug: true } } },
  });

  const rows: LeadRow[] = leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
    propertyTitle: lead.property?.title ?? null,
    propertySlug: lead.property?.slug ?? null,
  }));

  return (
    <>
      <AdminPageHeader eyebrow="Atendimento" title="Contatos" description="Mensagens recebidas pelo site. Atualize o status conforme o atendimento." />
      <LeadsClient rows={rows} />
    </>
  );
}
