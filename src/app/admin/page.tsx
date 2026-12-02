import Link from "next/link";
import { ArrowUpRight, Eye, FileText, Home, MessageSquare, Plus, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/shell";
import { Badge } from "@/components/ui";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { dateBR, PURPOSE_LABEL } from "@/lib/format";

export default async function AdminDashboard() {
  const context = await requireAgencyContext();
  if (!context) return null;
  const agencyId = context.agency.id;

  const [total, published, drafts, leads, newLeads, users, recentLeads, recentProperties] = await Promise.all([
    prisma.property.count({ where: { agencyId } }),
    prisma.property.count({ where: { agencyId, status: "PUBLISHED" } }),
    prisma.property.count({ where: { agencyId, status: "DRAFT" } }),
    prisma.lead.count({ where: { agencyId } }),
    prisma.lead.count({ where: { agencyId, status: "NOVO" } }),
    prisma.user.count({ where: { agencyId, active: true } }),
    prisma.lead.findMany({ where: { agencyId }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.property.findMany({ where: { agencyId }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Visão geral"
        title={`Olá, ${context.user.name.split(" ")[0]}`}
        description={`Acompanhe o que está acontecendo na ${context.agency.name} hoje.`}
        action={
          <Link href="/admin/imoveis/novo" className="focus-volt inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-press">
            <Plus size={17} /> Novo imóvel
          </Link>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-group bg-brand p-5 text-white sm:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Imóveis publicados</p>
              <p className="tabular mt-2 text-4xl font-bold text-volt">{published}</p>
              <p className="mt-1 text-xs text-white/50">de {total} cadastrados · {drafts} em rascunho</p>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/10 text-volt"><Home size={21} /></span>
          </div>
          <Link href="/admin/imoveis" className="focus-volt mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-volt hover:underline">
            Gerenciar imóveis <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="rounded-group border border-separator bg-surface p-5 shadow-card">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-volt text-brand"><MessageSquare size={19} /></span>
          <p className="tabular mt-4 text-3xl font-bold text-label">{newLeads}</p>
          <p className="text-xs text-label-2">contatos novos ({leads} no total)</p>
          <Link href="/admin/leads" className="focus-volt mt-3 inline-flex items-center gap-1 text-xs font-semibold text-label hover:underline">Ver contatos <ArrowUpRight size={13} /></Link>
        </div>

        <div className="rounded-group border border-separator bg-surface p-5 shadow-card">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-fill text-label"><Users size={19} /></span>
          <p className="tabular mt-4 text-3xl font-bold text-label">{users}</p>
          <p className="text-xs text-label-2">pessoas com acesso</p>
          <Link href="/admin/usuarios" className="focus-volt mt-3 inline-flex items-center gap-1 text-xs font-semibold text-label hover:underline">Ver equipe <ArrowUpRight size={13} /></Link>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-group border border-separator bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-label"><FileText size={18} /> Contatos recentes</h2>
            <Link href="/admin/leads" className="focus-volt text-xs font-semibold text-label-2 hover:underline">Ver todos</Link>
          </div>
          <div className="mt-4 divide-y divide-separator">
            {recentLeads.length > 0 ? recentLeads.map((lead) => (
              <div key={lead.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-label">{lead.name}</p>
                  <p className="truncate text-xs text-label-3">{lead.email} · {dateBR(lead.createdAt)}</p>
                </div>
                {lead.status === "NOVO" ? <Badge tone="volt">Novo</Badge> : <Badge tone="neutral">{lead.status}</Badge>}
              </div>
            )) : <p className="py-8 text-center text-sm text-label-3">Nenhum contato recebido ainda.</p>}
          </div>
        </div>

        <div className="rounded-group border border-separator bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-label"><Home size={18} /> Últimos imóveis</h2>
            <Link href="/admin/imoveis" className="focus-volt text-xs font-semibold text-label-2 hover:underline">Ver todos</Link>
          </div>
          <div className="mt-4 divide-y divide-separator">
            {recentProperties.length > 0 ? recentProperties.map((property) => (
              <Link key={property.id} href={`/admin/imoveis/${property.id}/editar`} className="focus-volt flex items-center justify-between gap-3 py-3 hover:bg-surface-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-label">{property.title}</p>
                  <p className="text-xs text-label-3">{PURPOSE_LABEL[property.purpose]} · {property.city}</p>
                </div>
                <Badge tone={property.status === "PUBLISHED" ? "green" : "neutral"}>
                  <Eye size={12} /> {property.status === "PUBLISHED" ? "Publicado" : "Rascunho"}
                </Badge>
              </Link>
            )) : <p className="py-8 text-center text-sm text-label-3">Cadastre seu primeiro imóvel.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
