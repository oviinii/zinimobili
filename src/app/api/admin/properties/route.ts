import { ok, fail, handleError, uniqueConstraint } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { toCents } from "@/lib/format";
import { requireAgencyContext } from "@/lib/auth";
import { parseImages, slugify } from "@/lib/utils";
import { propertySchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const context = await requireAgencyContext();
    if (!context) return fail("Não autorizado.", 401);

    const parsed = propertySchema.safeParse(await request.json());
    if (!parsed.success) return fail("Verifique os campos do imóvel.", 400, { fields: parsed.error.issues.map((i) => ({ path: String(i.path[0]), message: i.message })) });

    const data = parsed.data;
    const base = slugify(data.slug || data.title) || "imovel";
    let slug = base;
    for (let attempt = 1; attempt < 20; attempt++) {
      const exists = await prisma.property.findUnique({ where: { agencyId_slug: { agencyId: context.agency.id, slug } } });
      if (!exists) break;
      slug = `${base}-${attempt}`;
    }

    const images = parseImages(data.images).slice(0, 12);
    const property = await prisma.property.create({
      data: {
        agencyId: context.agency.id,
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

    await audit({ agencyId: context.agency.id, actorId: context.user.id, action: AUDIT.PROPERTY_CREATE, target: property.id });
    return ok({ ok: true, id: property.id, slug: property.slug }, 201);
  } catch (error) {
    if (uniqueConstraint(error)) return fail("Já existe um imóvel com esse endereço.", 409);
    return handleError(error);
  }
}
