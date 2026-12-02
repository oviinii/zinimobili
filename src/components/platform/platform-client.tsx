"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, ExternalLink, Loader2, Plus } from "lucide-react";
import { Alert, Badge, Button, Field, Input, Select, Textarea } from "@/components/ui";

export type AgencyRow = {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  active: boolean;
  properties: number;
  leads: number;
  users: number;
  createdAt: string;
};

export function PlatformClient({ rows }: { rows: AgencyRow[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [open, setOpen] = useState(rows.length === 0);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/platform/agencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          slug: data.get("slug"),
          domain: data.get("domain") || null,
          tagline: data.get("tagline"),
          description: data.get("description"),
          phone: data.get("phone"),
          email: data.get("email"),
          whatsapp: data.get("whatsapp"),
          address: data.get("address"),
          primary: data.get("primary") || "#08080D",
          accent: data.get("accent") || "#D4FF3F",
          adminName: data.get("adminName"),
          adminEmail: data.get("adminEmail"),
          adminPassword: data.get("adminPassword"),
        }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(json.error ?? "Não foi possível criar a imobiliária.");
      event.currentTarget.reset();
      setSuccess("Imobiliária criada com sucesso. O responsável já pode entrar no painel.");
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-label">Imobiliárias</h2>
          <p className="mt-1 text-sm text-label-2">{rows.length} {rows.length === 1 ? "instalação ativa" : "instalações ativas"} na plataforma.</p>
        </div>
        <Button onClick={() => setOpen(!open)} variant={open ? "secondary" : "primary"}>
          {open ? "Fechar formulário" : <><Plus size={17} /> Nova imobiliária</>}
        </Button>
      </div>

      {open ? (
        <form onSubmit={create} className="mb-8 rounded-group border border-separator bg-surface p-5 shadow-card sm:p-6">
          <h3 className="text-base font-semibold text-label">Dados da nova imobiliária</h3>
          <p className="mt-1 text-xs text-label-2">Cada imobiliária recebe um site isolado e um responsável com acesso ao painel.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Nome da imobiliária"><Input name="name" required minLength={2} placeholder="Imobiliária Exemplo" /></Field>
            <Field label="Slug" hint="Letras minúsculas, números e hífens."><Input name="slug" required placeholder="imobiliaria-exemplo" /></Field>
            <Field label="Domínio" hint="Ex.: imobiliariaexemplo.com (sem https://)."><Input name="domain" placeholder="imobiliariaexemplo.com" /></Field>
            <div className="sm:col-span-2"><Field label="Frase de destaque"><Input name="tagline" placeholder="Seu próximo endereço começa aqui." /></Field></div>
            <Field label="Telefone"><Input name="phone" /></Field>
            <Field label="E-mail de contato"><Input name="email" type="email" /></Field>
            <Field label="WhatsApp"><Input name="whatsapp" placeholder="5511999999999" /></Field>
            <div className="sm:col-span-3"><Field label="Endereço"><Input name="address" /></Field></div>
            <div className="sm:col-span-3"><Field label="Sobre"><Textarea name="description" rows={3} /></Field></div>
            <Field label="Cor principal"><Input name="primary" defaultValue="#08080D" /></Field>
            <Field label="Cor de destaque"><Input name="accent" defaultValue="#D4FF3F" /></Field>
            <div className="sm:col-span-3 border-t border-separator pt-4">
              <h4 className="text-sm font-semibold text-label">Responsável pela conta</h4>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <Field label="Nome"><Input name="adminName" required minLength={2} /></Field>
                <Field label="E-mail"><Input name="adminEmail" type="email" required /></Field>
                <Field label="Senha inicial"><Input name="adminPassword" type="text" required minLength={6} defaultValue="123456" /></Field>
              </div>
            </div>
          </div>
          {error ? <div className="mt-4"><Alert>{error}</Alert></div> : null}
          {success ? <div className="mt-4"><Alert tone="success">{success}</Alert></div> : null}
          <Button type="submit" size="lg" className="mt-5" disabled={loading}>
            {loading ? <Loader2 size={17} className="animate-spin" /> : <Plus size={17} />} Criar imobiliária
          </Button>
        </form>
      ) : null}

      {error && !open ? <div className="mb-4"><Alert>{error}</Alert></div> : null}
      {success && !open ? <div className="mb-4"><Alert tone="success">{success}</Alert></div> : null}

      <div className="space-y-3">
        {rows.length === 0 ? (
          <div className="rounded-group border border-dashed border-separator bg-surface p-10 text-center text-sm text-label-2">
            Nenhuma imobiliária cadastrada. Crie a primeira usando o botão acima.
          </div>
        ) : rows.map((agency) => {
          const site = agency.domain ? `http://${agency.domain}` : `/?ag=${agency.slug}`;
          return (
            <article key={agency.id} className="rounded-group border border-separator bg-surface p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[13px] bg-brand text-volt"><Building2 size={20} /></span>
                  <div>
                    <h3 className="flex flex-wrap items-center gap-2 text-base font-semibold text-label">
                      {agency.name}
                      <Badge tone={agency.active ? "green" : "red"}>{agency.active ? "Ativa" : "Inativa"}</Badge>
                    </h3>
                    <p className="mt-1 text-xs text-label-3">
                      /{agency.slug} · {agency.domain ?? "sem domínio (acesso por slug)"} · desde {new Date(agency.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={site} target="_blank" className="focus-volt inline-flex h-9 items-center gap-1.5 rounded-full border border-separator px-3 text-xs font-semibold text-label-2 hover:bg-surface-2">
                    Ver site <ExternalLink size={13} />
                  </Link>
                  <Link href={`/login?ag=${agency.slug}`} className="focus-volt inline-flex h-9 items-center rounded-full bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-press">
                    Painel
                  </Link>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-separator pt-3 text-xs text-label-2">
                <span><strong className="tabular text-label">{agency.properties}</strong> imóveis</span>
                <span><strong className="tabular text-label">{agency.leads}</strong> contatos</span>
                <span><strong className="tabular text-label">{agency.users}</strong> acessos</span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-label-3">Dica: <code className="rounded bg-fill px-1.5 py-0.5">/?ag=slug</code> seleciona a imobiliária no ambiente local; em produção use o domínio cadastrado.</p>
    </div>
  );
}
