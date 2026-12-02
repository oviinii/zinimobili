import { cookies, headers } from "next/headers";
import type { Agency } from "@prisma/client";
import { prisma } from "./db";

const TENANT_COOKIE = process.env.TENANT_COOKIE ?? "zi_tenant";

export function normalizeHost(input: string | null | undefined): string {
  if (!input) return "";
  return input.split(",")[0]!.trim().split(":")[0]!.toLowerCase().replace(/\.$/, "");
}

/**
 * Resolve a imobiliária da vez:
 * 1) domínio exato (imobiliariaexemplo.com)
 * 2) subdomínio em *.localhost (ex: exemplo.localhost:3000)
 * 3) cookie zi_tenant (seleção manual no dev, via ?ag=slug)
 * 4) DEFAULT_AGENCY_SLUG do .env
 */
export async function resolveAgency(slugOverride?: string): Promise<Agency | null> {
  const h = await headers();
  const host = normalizeHost(h.get("x-forwarded-host") ?? h.get("host"));
  const isLocal = !host || host === "localhost" || host === "127.0.0.1" || host.endsWith(".localhost");

  // override explícito (?ag=slug) só vale em localhost — em domínio real, o domínio manda.
  if (isLocal && slugOverride && /^[a-z0-9-]{2,80}$/.test(slugOverride)) {
    const chosen = await prisma.agency.findFirst({ where: { slug: slugOverride, active: true } });
    if (chosen) return chosen;
  }

  let agency: Agency | null = null;

  if (host && !isLocal) {
    agency = await prisma.agency.findFirst({ where: { domain: host, active: true } });
    return agency; // domínio customizado não cai no fallback, para nunca vazar outro inquilino
  }

  if (host.endsWith(".localhost")) {
    const slug = host.slice(0, -".localhost".length);
    if (slug) agency = await prisma.agency.findFirst({ where: { slug, active: true } });
  }

  if (!agency) {
    const cookieSlug = (await cookies()).get(TENANT_COOKIE)?.value;
    if (cookieSlug) agency = await prisma.agency.findFirst({ where: { slug: cookieSlug, active: true } });
  }

  if (!agency && process.env.DEFAULT_AGENCY_SLUG) {
    agency = await prisma.agency.findFirst({
      where: { slug: process.env.DEFAULT_AGENCY_SLUG, active: true },
    });
  }

  return agency;
}

export { TENANT_COOKIE };
