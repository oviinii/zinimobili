export const PURPOSE_LABEL: Record<string, string> = {
  SALE: "Comprar",
  RENT: "Alugar",
};

export const TYPE_LABEL: Record<string, string> = {
  APARTMENT: "Apartamento",
  HOUSE: "Casa",
  ROOM: "Quarto / Kitnet",
  COMMERCIAL: "Comercial",
  LAND: "Terreno",
};

export const LEAD_STATUS_LABEL: Record<string, string> = {
  NOVO: "Novo",
  EM_CONTATO: "Em contato",
  FECHADO: "Fechado",
  DESCARTADO: "Descartado",
};

export function brl(cents: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

export function number(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}

export function dateBR(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function shortDate(value: Date | string): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(d);
}

export function toCents(value: string | number): number {
  if (typeof value === "number") return Math.round(value * 100);
  const clean = value.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  return Math.round(Number(clean || 0) * 100);
}

export function fromCents(value: number): string {
  return (value / 100).toFixed(2).replace(".", ",");
}
