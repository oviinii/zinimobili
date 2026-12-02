import { ok } from "@/lib/api";
import { audit, AUDIT } from "@/lib/audit";
import { clearSessionCookie, getSession } from "@/lib/auth";

export async function POST() {
  const session = await getSession();
  if (session) {
    await audit({ agencyId: session.user.agencyId, actorId: session.user.id, action: AUDIT.LOGOUT });
  }
  await clearSessionCookie();
  return ok({ ok: true });
}
