import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/shell";
import { PropertyForm, type PropertyInitial } from "@/components/admin/property-form";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditPropertyPage({ params }: PageProps) {
  const context = await requireAgencyContext();
  if (!context) notFound();
  const { id } = await params;

  const property = await prisma.property.findFirst({ where: { id, agencyId: context.agency.id } });
  if (!property) notFound();

  const initial: PropertyInitial = {
    id: property.id,
    title: property.title,
    slug: property.slug,
    purpose: property.purpose,
    type: property.type,
    status: property.status,
    price: property.price,
    condoFee: property.condoFee,
    iptu: property.iptu,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    parking: property.parking,
    area: property.area,
    city: property.city,
    neighborhood: property.neighborhood,
    address: property.address,
    description: property.description,
    coverUrl: property.coverUrl,
    images: property.images,
    featured: property.featured,
  };

  return (
    <>
      <AdminPageHeader eyebrow="Imóveis" title="Editar imóvel" description={property.title} />
      <PropertyForm initial={initial} />
    </>
  );
}
