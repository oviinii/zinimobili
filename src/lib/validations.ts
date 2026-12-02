import { z } from "zod";

export const loginSchema = z.object({
  email: z.email({ error: "E-mail inválido" }),
  password: z.string().min(6, { error: "Senha inválida" }),
  slug: z.string().trim().max(80).optional(),
});

export const propertySchema = z.object({
  title: z.string().trim().min(3, { error: "Informe o título" }).max(140),
  slug: z.string().trim().max(100).optional(),
  purpose: z.enum(["SALE", "RENT"]),
  type: z.enum(["APARTMENT", "HOUSE", "ROOM", "COMMERCIAL", "LAND"]),
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
  price: z.string().trim().min(1, { error: "Informe o preço" }),
  condoFee: z.string().trim().optional().default(""),
  iptu: z.string().trim().optional().default(""),
  bedrooms: z.coerce.number().int().min(0).max(99).default(0),
  bathrooms: z.coerce.number().int().min(0).max(99).default(0),
  parking: z.coerce.number().int().min(0).max(99).default(0),
  area: z.coerce.number().min(0).max(100000).default(0),
  city: z.string().trim().min(2, { error: "Informe a cidade" }).max(80),
  neighborhood: z.string().trim().max(80).optional().default(""),
  address: z.string().trim().max(180).optional().default(""),
  description: z.string().trim().max(5000).optional().default(""),
  coverUrl: z.url({ error: "URL inválida" }).or(z.literal("")).default(""),
  images: z.string().trim().max(4000).optional().default(""),
  featured: z.boolean().default(false),
});

export type PropertyInput = z.infer<typeof propertySchema>;

export const leadSchema = z.object({
  name: z.string().trim().min(2, { error: "Informe seu nome" }).max(100),
  email: z.email({ error: "E-mail inválido" }),
  phone: z.string().trim().max(30).optional().default(""),
  message: z.string().trim().min(5, { error: "Escreva uma mensagem" }).max(2000),
  propertyId: z.string().trim().max(64).optional().nullable(),
  website: z.string().max(0).optional().default(""), // honeypot
});

export const agencySchema = z.object({
  name: z.string().trim().min(2, { error: "Informe o nome" }).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, { error: "Use letras minúsculas, números e hífens" }),
  domain: z.string().trim().max(120).optional().nullable(),
  tagline: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(3000).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  email: z.email({ error: "E-mail inválido" }).or(z.literal("")).default(""),
  whatsapp: z.string().trim().max(30).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  logoUrl: z.url({ error: "URL inválida" }).or(z.literal("")).default(""),
  primary: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, { error: "Use uma cor hexadecimal" }).default("#08080D"),
  accent: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, { error: "Use uma cor hexadecimal" }).default("#D4FF3F"),
  adminName: z.string().trim().min(2).max(100).optional(),
  adminEmail: z.email().optional(),
  adminPassword: z.string().trim().min(6).optional(),
});

export const agencyConfigSchema = agencySchema.pick({
  name: true,
  tagline: true,
  description: true,
  phone: true,
  email: true,
  whatsapp: true,
  address: true,
  logoUrl: true,
  primary: true,
  accent: true,
});

export const userSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().trim().min(6, { error: "Mínimo de 6 caracteres" }),
  role: z.enum(["MASTER", "USER"]).default("USER"),
});

export const leadStatusSchema = z.object({
  status: z.enum(["NOVO", "EM_CONTATO", "FECHADO", "DESCARTADO"]),
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
