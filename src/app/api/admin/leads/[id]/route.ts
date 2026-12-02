import { ok, fail, handleError } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leadStatusSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    const context = await requireAgencyContext();
    if (!context) return fail("Não autorizado.", 401);
    const { id } = await params;

    const existing = await prisma.lead.findFirst({ where: { id, agencyId: context.agency.id }, select: { id: true } });
    if (!existing) return fail("Contato não encontrado.", 404);

    const parsed = leadStatusSchema.safeParse(await request.json());
    if (!parsed.success) return fail("Status inválido.", 400);

    await prisma.lead.update({ where: { id }, data: { status: parsed.data.status } });
    await audit({ agencyId: context.agency.id, actorId: context.user.id, action: AUDIT.LEAD_STATUS, target: id });
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
