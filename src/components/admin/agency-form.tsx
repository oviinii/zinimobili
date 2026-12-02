"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Palette, Save } from "lucide-react";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui";
import { Monogram } from "@/components/brand";

export type AgencyInitial = {
  name: string;
  tagline: string;
  description: string;
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  logoUrl: string;
  primary: string;
  accent: string;
};

export function AgencyForm({ initial }: { initial: AgencyInitial }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [primary, setPrimary] = useState(initial.primary);
  const [accent, setAccent] = useState(initial.accent);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/agency", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          tagline: data.get("tagline"),
          description: data.get("description"),
          phone: data.get("phone"),
          email: data.get("email"),
          whatsapp: data.get("whatsapp"),
          address: data.get("address"),
          logoUrl: data.get("logoUrl"),
          primary,
          accent,
        }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(json.error ?? "Não foi possível salvar.");
      setSuccess("Alterações salvas. Atualize a página do site para ver o novo visual.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <div className="space-y-5">
        <div className="rounded-group border border-separator bg-surface p-5 shadow-card sm:p-6">
          <h2 className="text-base font-semibold text-label">Dados da imobiliária</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Nome"><Input name="name" required defaultValue={initial.name} /></Field>
            <Field label="Frase de destaque"><Input name="tagline" defaultValue={initial.tagline} placeholder="Seu próximo endereço começa aqui." /></Field>
            <Field label="Telefone"><Input name="phone" defaultValue={initial.phone} /></Field>
            <Field label="WhatsApp" hint="Somente números, com DDI (ex.: 5511999999999)."><Input name="whatsapp" defaultValue={initial.whatsapp} placeholder="5511999999999" /></Field>
            <Field label="E-mail"><Input name="email" type="email" defaultValue={initial.email} /></Field>
            <Field label="Endereço"><Input name="address" defaultValue={initial.address} /></Field>
            <div className="sm:col-span-2">
              <Field label="Sobre a imobiliária"><Textarea name="description" rows={5} defaultValue={initial.description} /></Field>
            </div>
          </div>
        </div>

        <div className="rounded-group border border-separator bg-surface p-5 shadow-card sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-label"><Palette size={18} /> Visual do site</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Cor principal (tinta)">
              <div className="flex gap-2">
                <input type="color" value={primary} onChange={(event) => setPrimary(event.target.value)} className="focus-volt h-11 w-14 cursor-pointer rounded-control border border-separator bg-surface p-1" aria-label="Escolher cor principal" />
                <Input value={primary} onChange={(event) => setPrimary(event.target.value)} pattern="^#[0-9a-fA-F]{6}$" />
              </div>
            </Field>
            <Field label="Cor de destaque (volt)">
              <div className="flex gap-2">
                <input type="color" value={accent} onChange={(event) => setAccent(event.target.value)} className="focus-volt h-11 w-14 cursor-pointer rounded-control border border-separator bg-surface p-1" aria-label="Escolher cor de destaque" />
                <Input value={accent} onChange={(event) => setAccent(event.target.value)} pattern="^#[0-9a-fA-F]{6}$" />
              </div>
            </Field>
            <div className="sm:col-span-2">
              <Field label="URL do logotipo" hint="Deixe vazio para usar o monograma com as iniciais.">
                <Input name="logoUrl" type="url" defaultValue={initial.logoUrl} placeholder="https://..." />
              </Field>
            </div>
          </div>
        </div>

        {error ? <Alert>{error}</Alert> : null}
        {success ? <Alert tone="success">{success}</Alert> : null}
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          {loading ? "Salvando..." : "Salvar configurações"}
        </Button>
      </div>

      <aside className="h-fit rounded-[26px] overflow-hidden border border-separator bg-surface shadow-card">
        <div style={{ background: primary, color: accent }} className="p-6">
          <Monogram label={initial.name} />
          <p className="mt-4 text-lg font-bold text-white">{initial.name}</p>
          <p className="mt-1 text-xs text-white/60">{initial.tagline || "Sua frase de destaque aparece aqui."}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-label-3">Prévia do botão</p>
          <div className="mt-3 rounded-control p-4 text-center text-sm font-bold" style={{ background: primary, color: "#fff" }}>Ver imóveis</div>
          <div className="mt-2 rounded-control p-4 text-center text-sm font-bold" style={{ background: accent, color: primary }}>Falar no WhatsApp</div>
          <p className="mt-4 text-[11px] leading-relaxed text-label-3">As cores são aplicadas automaticamente ao site público e ao painel.</p>
        </div>
      </aside>
    </form>
  );
}
