import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Agency, User } from "@prisma/client";
import { prisma } from "./db";
import { TENANT_COOKIE } from "./tenant";

const SESSION_COOKIE = process.env.SESSION_COOKIE ?? "zi_session";

export type SessionPayload = {
  sub: string;
  role: string;
  agencyId: string | null;
  sa: boolean;
};

function secret(): Uint8Array {
  const value = process.env.JWT_SECRET ?? "dev-secret-change-me-32-chars-minimum";
  return new TextEncoder().encode(value);
}

export async function signSession(payload: SessionPayload, days = 7): Promise<string> {
  return new SignJWT({ role: payload.role, agencyId: payload.agencyId, sa: payload.sa === true })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(secret());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return {
      sub: payload.sub,
      role: String(payload.role ?? "USER"),
      agencyId: typeof payload.agencyId === "string" ? payload.agencyId : null,
      sa: payload.sa === true,
    };
  } catch {
    return null;
  }
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.COOKIE_SECURE === "1",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, cookieOptions);
}

export async function setTenantCookie(slug: string) {
  const store = await cookies();
  store.set(TENANT_COOKIE, slug, { ...cookieOptions, maxAge: 60 * 60 * 24 * 365 });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

export async function getSession(): Promise<{ user: User; payload: SessionPayload } | null> {
  const token = await getSessionToken();
  if (!token) return null;
  const payload = await verifySession(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.active) return null;
  return { user, payload };
}

/** Sessão de uma imobiliária: toda consulta deve usar agency.id. */
export async function requireAgencyContext(): Promise<{ user: User; agency: Agency } | null> {
  const session = await getSession();
  if (!session || !session.user.agencyId || session.payload.sa) return null;
  const agency = await prisma.agency.findUnique({ where: { id: session.user.agencyId } });
  if (!agency || !agency.active) return null;
  return { user: session.user, agency };
}

export async function requirePlatformAdmin(): Promise<User | null> {
  const session = await getSession();
  if (!session || !session.user.isPlatformAdmin || !session.payload.sa) return null;
  return session.user;
}

export { SESSION_COOKIE };
