"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Image as ImageIcon, Loader2, Save } from "lucide-react";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { fromCents } from "@/lib/format";
import { parseImages } from "@/lib/utils";

export type PropertyInitial = {
  id?: string;
  title?: string;
  slug?: string;
  purpose?: string;
  type?: string;
  status?: string;
  price?: number;
  condoFee?: number;
  iptu?: number;
  bedrooms?: number;
  bathrooms?: number;
  parking?: number;
  area?: number;
  city?: string;
  neighborhood?: string;
  address?: string;
  description?: string;
  coverUrl?: string;
  images?: string;
  featured?: boolean;
};

export function PropertyForm({ initial }: { initial?: PropertyInitial }) {
  const router = useRouter();
  const editing = Boolean(initial?.id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  function value(key: keyof PropertyInitial): string {
    if (fields[String(key)] !== undefined) return fields[String(key)]!;
    const raw = initial?.[key];
    if (raw === undefined || raw === null) return "";
    if (["price", "condoFee", "iptu"].includes(String(key))) return fromCents(Number(raw));
    if (String(key) === "area") return String(raw).replace(".", ",");
    return String(raw);
  }

  function setValue(key: string, next: string) {
    setFields((current) => ({ ...current, [key]: next }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const images = String(data.get("images") ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: data.get("title"),
      slug: data.get("slug"),
      purpose: data.get("purpose"),
      type: data.get("type"),
      status: data.get("status"),
      price: data.get("price"),
      condoFee: data.get("condoFee"),
      iptu: data.get("iptu"),
      bedrooms: data.get("bedrooms"),
      bathrooms: data.get("bathrooms"),
      parking: data.get("parking"),
      area: data.get("area"),
      city: data.get("city"),
      neighborhood: data.get("neighborhood"),
      address: data.get("address"),
      description: data.get("description"),
      coverUrl: data.get("coverUrl"),
      images: JSON.stringify(images),
      featured: data.get("featured") === "on",
    };

    try {
      const response = await fetch(editing ? `/api/admin/properties/${initial?.id}` : "/api/admin/properties", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await response.json()) as { error?: string; fields?: Record<string, string> };
      if (!response.ok) {
        const detail = json.fields ? ` (${Object.values(json.fields).join(", ")})` : "";
        throw new Error((json.error ?? "Não foi possível salvar.") + detail);
      }
      router.push("/admin/imoveis");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="rounded-group border border-separator bg-surface p-5 shadow-card sm:p-6">
        <h2 className="text-base font-semibold text-label">Informações principais</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Título do imóvel">
              <Input name="title" required minLength={3} maxLength={140} defaultValue={value("title")} placeholder="Ex.: Apartamento amplo no Jardins" />
            </Field>
          </div>
          <Field label="Endereço para o site" hint="Gerado automaticamente a partir do título se vazio.">
            <Input name="slug" defaultValue={value("slug")} placeholder="apartamento-amplo-jardins" />
          </Field>
          <Field label="Cidade">
            <Input name="city" required defaultValue={value("city")} placeholder="São Paulo" />
          </Field>
          <Field label="Finalidade">
            <Select name="purpose" defaultValue={value("purpose") || "SALE"}>
              <option value="SALE">Venda</option>
              <option value="RENT">Aluguel</option>
            </Select>
          </Field>
          <Field label="Tipo de imóvel">
            <Select name="type" defaultValue={value("type") || "APARTMENT"}>
              <option value="APARTMENT">Apartamento</option>
              <option value="HOUSE">Casa</option>
              <option value="ROOM">Quarto / Kitnet</option>
              <option value="COMMERCIAL">Comercial</option>
              <option value="LAND">Terreno</option>
            </Select>
          </Field>
          <Field label="Bairro">
            <Input name="neighborhood" defaultValue={value("neighborhood")} placeholder="Jardins" />
          </Field>
          <Field label="Endereço">
            <Input name="address" defaultValue={value("address")} placeholder="Rua, número" />
          </Field>
        </div>
      </div>

      <div className="rounded-group border border-separator bg-surface p-5 shadow-card sm:p-6">
        <h2 className="text-base font-semibold text-label">Valores e características</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Preço de venda / aluguel (R$)">
            <Input name="price" inputMode="decimal" required defaultValue={value("price")} placeholder="850000,00" className="tabular" />
          </Field>
          <Field label="Condomínio (R$)">
            <Input name="condoFee" inputMode="decimal" defaultValue={value("condoFee")} placeholder="0,00" className="tabular" />
          </Field>
          <Field label="IPTU anual (R$)">
            <Input name="iptu" inputMode="decimal" defaultValue={value("iptu")} placeholder="0,00" className="tabular" />
          </Field>
          <Field label="Quartos"><Input name="bedrooms" type="number" min={0} max={99} defaultValue={value("bedrooms") || "0"} /></Field>
          <Field label="Banheiros"><Input name="bathrooms" type="number" min={0} max={99} defaultValue={value("bathrooms") || "0"} /></Field>
          <Field label="Vagas de garagem"><Input name="parking" type="number" min={0} max={99} defaultValue={value("parking") || "0"} /></Field>
          <Field label="Área (m²)"><Input name="area" inputMode="decimal" defaultValue={value("area") || "0"} placeholder="118,5" /></Field>
          <Field label="Status">
            <Select name="status" defaultValue={value("status") || "PUBLISHED"}>
              <option value="PUBLISHED">Publicado</option>
              <option value="DRAFT">Rascunho</option>
            </Select>
          </Field>
          <label className="flex items-end gap-2 pb-3 text-sm font-medium text-label-2">
            <input name="featured" type="checkbox" defaultChecked={initial?.featured ?? false} className="focus-volt h-5 w-5 accent-[var(--brand)]" />
            Destacar na home
          </label>
        </div>
      </div>

      <div className="rounded-group border border-separator bg-surface p-5 shadow-card sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-label"><ImageIcon size={18} /> Fotos e descrição</h2>
        <div className="mt-5 grid gap-4">
          <Field label="URL da foto de capa" hint="Cole o link de uma imagem. Se vazio, usa a primeira foto abaixo.">
            <Input name="coverUrl" type="url" defaultValue={value("coverUrl")} placeholder="https://..." />
          </Field>
          <Field label="Fotos adicionais" hint="Uma URL por linha (máximo 12).">
            <Textarea
              name="images"
              rows={4}
              defaultValue={initial?.images ? parseImages(initial.images).join("\n") : undefined}
              placeholder={"https://.../foto1.jpg\nhttps://.../foto2.jpg"}
            />
          </Field>
          <Field label="Descrição">
            <Textarea name="description" rows={6} defaultValue={value("description")} placeholder="Descreva os diferenciais do imóvel, localização e condomínio." />
          </Field>
        </div>
      </div>

      {error ? <Alert>{error}</Alert> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/imoveis" className="focus-volt inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-label-2 hover:bg-fill"><ArrowLeft size={16} /> Cancelar</Link>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          {loading ? "Salvando..." : editing ? "Salvar alterações" : "Cadastrar imóvel"}
        </Button>
      </div>
    </form>
  );
}
