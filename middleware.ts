import { NextRequest, NextResponse } from "next/server";

/**
 * Seleção manual de inquilino para desenvolvimento: /?ag=slug
 * Em produção o inquilino vem do domínio (ver src/lib/tenant.ts).
 */
export function middleware(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("ag");
  if (!slug || !/^[a-z0-9-]{2,80}$/.test(slug)) return NextResponse.next();

  const response = NextResponse.next();
  response.cookies.set(process.env.TENANT_COOKIE ?? "zi_tenant", slug, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "1",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
