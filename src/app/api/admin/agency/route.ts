import { ok, fail, handleError } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { agencyConfigSchema } from "@/lib/validations";

export async function PATCH(request: Request) {
  try {
    const context = await requireAgencyContext();
    if (!context) return fail("Não autorizado.", 401);
    if (context.user.role !== "MASTER") return fail("Só o responsável pela imobiliária pode alterar estes dados.", 403);

    const parsed = agencyConfigSchema.safeParse(await request.json());
    if (!parsed.success) return fail("Verifique os dados da imobiliária.", 400);

    const data = parsed.data;
    await prisma.agency.update({
      where: { id: context.agency.id },
      data: {
        name: data.name,
        tagline: data.tagline ?? "",
        description: data.description ?? "",
        phone: data.phone ?? "",
        email: data.email ?? "",
        whatsapp: data.whatsapp ?? "",
        address: data.address ?? "",
        logoUrl: data.logoUrl ?? "",
        primary: data.primary,
        accent: data.accent,
      },
    });

    await audit({ agencyId: context.agency.id, actorId: context.user.id, action: AUDIT.AGENCY_UPDATE });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
