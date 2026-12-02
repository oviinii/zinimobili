import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/shell";
import { PropertiesTable, type PropertyRow } from "@/components/admin/properties-table";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminPropertiesPage() {
  const context = await requireAgencyContext();
  if (!context) return null;

  const properties = await prisma.property.findMany({
    where: { agencyId: context.agency.id },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const rows: PropertyRow[] = properties.map((property) => ({
    id: property.id,
    title: property.title,
    slug: property.slug,
    purpose: property.purpose,
    status: property.status,
    city: property.city,
    price: property.price,
    views: property.views,
    featured: property.featured,
  }));

  return (
    <>
      <AdminPageHeader
        eyebrow="Gestão"
        title="Imóveis"
        description="Cadastre, edite e publique os imóveis da imobiliária."
        action={
          <Link href="/admin/imoveis/novo" className="focus-volt inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-press">
            <Plus size={17} /> Novo imóvel
          </Link>
        }
      />
      <PropertiesTable rows={rows} />
    </>
  );
}
