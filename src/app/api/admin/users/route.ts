import bcrypt from "bcryptjs";
import { ok, fail, handleError, uniqueConstraint } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { userSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const context = await requireAgencyContext();
    if (!context) return fail("Não autorizado.", 401);
    if (context.user.role !== "MASTER") return fail("Só o responsável pela imobiliária pode criar usuários.", 403);

    const parsed = userSchema.safeParse(await request.json());
    if (!parsed.success) return fail("Verifique os dados do usuário.", 400);

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash: bcrypt.hashSync(parsed.data.password, 10),
        role: parsed.data.role,
        agencyId: context.agency.id,
      },
    });

    await audit({ agencyId: context.agency.id, actorId: context.user.id, action: AUDIT.USER_CREATE, target: user.id });
    return ok({ ok: true, id: user.id }, 201);
  } catch (error) {
    if (uniqueConstraint(error)) return fail("Já existe um usuário com este e-mail.", 409);
    return handleError(error);
  }
}
