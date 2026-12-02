import { prisma } from "./db";

export async function audit(input: {
  agencyId?: string | null;
  actorId?: string | null;
  action: string;
  target?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        agencyId: input.agencyId ?? null,
        actorId: input.actorId ?? null,
        action: input.action,
        target: input.target ?? "",
      },
    });
  } catch {
    // auditoria nunca derruba a operação principal
  }
}

export const AUDIT = {
  LOGIN: "AUTH_LOGIN",
  LOGOUT: "AUTH_LOGOUT",
  AGENCY_CREATE: "AGENCY_CREATE",
  AGENCY_UPDATE: "AGENCY_UPDATE",
  PROPERTY_CREATE: "PROPERTY_CREATE",
  PROPERTY_UPDATE: "PROPERTY_UPDATE",
  PROPERTY_DELETE: "PROPERTY_DELETE",
  LEAD_CREATE: "LEAD_CREATE",
  LEAD_STATUS: "LEAD_STATUS",
  USER_CREATE: "USER_CREATE",
} as const;
