import bcrypt from "bcryptjs";
import { ok, fail } from "@/lib/api";
import { AUDIT, audit } from "@/lib/audit";
import { setSessionCookie, setTenantCookie, signSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { resolveAgency } from "@/lib/tenant";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return fail("E-mail ou senha inválidos.", 401);

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    const key = `login:${parsed.data.email}:${ip}`;
    if (!rateLimit(key, 8, 10 * 60 * 1000)) return fail("Muitas tentativas. Aguarde alguns minutos.", 429);

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.active || !bcrypt.compareSync(parsed.data.password, user.passwordHash)) {
      return fail("E-mail ou senha inválidos.", 401);
    }

    const agParam = new URL(request.url).searchParams.get("ag") ?? undefined;
    const current = await resolveAgency(parsed.data.slug ?? agParam);
    if (!user.isPlatformAdmin && current && current.id !== user.agencyId) {
      return fail("Esta conta não pertence a esta imobiliária.", 403);
    }

    const agency = user.agencyId
      ? await prisma.agency.findUnique({ where: { id: user.agencyId } })
      : null;
    if (!user.isPlatformAdmin && (!agency || !agency.active)) return fail("Imobiliária indisponível.", 403);

    const token = await signSession({
      sub: user.id,
      role: user.role,
      agencyId: user.agencyId,
      sa: user.isPlatformAdmin,
    });

    await setSessionCookie(token);
    if (agency) await setTenantCookie(agency.slug);
    await audit({ agencyId: agency?.id, actorId: user.id, action: AUDIT.LOGIN });

    return ok({ ok: true, redirect: user.isPlatformAdmin ? "/plataforma" : "/admin" });
  } catch {
    return fail("Não foi possível entrar. Tente novamente.", 500);
  }
}
