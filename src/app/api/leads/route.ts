import { ok, fail, handleError } from "@/lib/api";
import { audit, AUDIT } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { resolveAgency } from "@/lib/tenant";
import { leadSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const agParam = new URL(request.url).searchParams.get("ag") ?? undefined;
    const agency = await resolveAgency(agParam);
    if (!agency) return fail("Imobiliária não encontrada.", 404);

    const body = await request.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) return fail("Verifique os campos do formulário.", 400);

    // Honeypot: bots preenchem o campo oculto; fingimos sucesso sem gravar.
    if (parsed.data.website) return ok({ ok: true });

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    if (!rateLimit(`lead:${agency.id}:${ip}`, 6, 10 * 60 * 1000)) {
      return fail("Muitas mensagens enviadas. Aguarde alguns minutos.", 429);
    }

    let propertyId: string | null = null;
    if (parsed.data.propertyId) {
      const property = await prisma.property.findFirst({
        where: { id: parsed.data.propertyId, agencyId: agency.id, status: "PUBLISHED" },
        select: { id: true },
      });
      if (!property) return fail("Imóvel indisponível.", 400);
      propertyId = property.id;
    }

    const lead = await prisma.lead.create({
      data: {
        agencyId: agency.id,
        propertyId,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone ?? "",
        message: parsed.data.message,
      },
    });

    await audit({ agencyId: agency.id, action: AUDIT.LEAD_CREATE, target: lead.id });
    return ok({ ok: true, id: lead.id }, 201);
  } catch (error) {
    return handleError(error);
  }
}
