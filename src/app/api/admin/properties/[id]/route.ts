import { ok, fail, handleError } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toCents } from "@/lib/format";
import { parseImages, slugify } from "@/lib/utils";
import { propertySchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const context = await requireAgencyContext();
    if (!context) return fail("Não autorizado.", 401);
    const { id } = await params;

    const existing = await prisma.property.findFirst({ where: { id, agencyId: context.agency.id } });
    if (!existing) return fail("Imóvel não encontrado.", 404);

    const parsed = propertySchema.safeParse(await request.json());
    if (!parsed.success) return fail("Verifique os campos do imóvel.", 400);
    const data = parsed.data;

    let slug = existing.slug;
    if (data.slug && slugify(data.slug) !== existing.slug) {
      const base = slugify(data.slug) || "imovel";
      slug = base;
      for (let attempt = 1; attempt < 20; attempt++) {
        const clash = await prisma.property.findFirst({ where: { agencyId: context.agency.id, slug, id: { not: id } } });
        if (!clash) break;
        slug = `${base}-${attempt}`;
      }
    }

    const images = parseImages(data.images).slice(0, 12);
    const property = await prisma.property.update({
      where: { id },
      data: {
        title: data.title,
        slug,
        purpose: data.purpose,
        type: data.type,
        status: data.status,
        price: toCents(data.price),
        condoFee: toCents(data.condoFee),
        iptu: toCents(data.iptu),
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        parking: data.parking,
        area: data.area,
        city: data.city,
        neighborhood: data.neighborhood ?? "",
        address: data.address ?? "",
        description: data.description ?? "",
        coverUrl: data.coverUrl || images[0] || "",
        images: JSON.stringify(images),
        featured: data.featured,
      },
    });

    await audit({ agencyId: context.agency.id, actorId: context.user.id, action: AUDIT.PROPERTY_UPDATE, target: id });
    return ok({ ok: true, id: property.id, slug: property.slug });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const context = await requireAgencyContext();
    if (!context) return fail("Não autorizado.", 401);
    const { id } = await params;

    const existing = await prisma.property.findFirst({ where: { id, agencyId: context.agency.id }, select: { id: true } });
    if (!existing) return fail("Imóvel não encontrado.", 404);

    await prisma.property.delete({ where: { id } });
    await audit({ agencyId: context.agency.id, actorId: context.user.id, action: AUDIT.PROPERTY_DELETE, target: id });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
