import bcrypt from "bcryptjs";
import { ok, fail, handleError, uniqueConstraint } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { requirePlatformAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { agencySchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const admin = await requirePlatformAdmin();
    if (!admin) return fail("Não autorizado.", 401);

    const parsed = agencySchema.safeParse(await request.json());
    if (!parsed.success) return fail("Verifique os dados da imobiliária.", 400);

    const data = parsed.data;
    if (!data.adminName || !data.adminEmail || !data.adminPassword) {
      return fail("Informe nome, e-mail e senha do responsável.", 400);
    }

    const domain = data.domain?.trim().toLowerCase() || null;
    if (domain) {
      const clash = await prisma.agency.findUnique({ where: { domain } });
      if (clash) return fail("Este domínio já está cadastrado.", 409);
    }

    const agency = await prisma.agency.create({
      data: {
        slug: data.slug,
        name: data.name,
        domain,
        tagline: data.tagline ?? "",
        description: data.description ?? "",
        phone: data.phone ?? "",
        email: data.email ?? "",
        whatsapp: data.whatsapp ?? "",
        address: data.address ?? "",
        logoUrl: data.logoUrl ?? "",
        primary: data.primary,
        accent: data.accent,
        users: {
          create: {
            name: data.adminName,
            email: data.adminEmail.trim().toLowerCase(),
            passwordHash: bcrypt.hashSync(data.adminPassword, 10),
            role: "MASTER",
          },
        },
      },
    });

    await audit({ actorId: admin.id, action: AUDIT.AGENCY_CREATE, target: agency.id });
    return ok({ ok: true, id: agency.id, slug: agency.slug }, 201);
  } catch (error) {
    if (uniqueConstraint(error)) return fail("Slug, domínio ou e-mail já cadastrado.", 409);
    return handleError(error);
  }
}
