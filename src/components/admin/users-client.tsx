"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, Users } from "lucide-react";
import { Alert, Badge, Button, EmptyState, Field, Input, Select } from "@/components/ui";
import { dateBR } from "@/lib/format";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
};

export function UsersClient({ rows, canManage }: { rows: UserRow[]; canManage: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          password: data.get("password"),
          role: data.get("role"),
        }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(json.error ?? "Não foi possível criar o usuário.");
      event.currentTarget.reset();
      setSuccess("Usuário criado. Ele já pode entrar no painel.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="rounded-group border border-separator bg-surface p-5 shadow-card">
        <h2 className="flex items-center gap-2 text-base font-semibold text-label"><Users size={18} /> Equipe com acesso</h2>
        <div className="mt-4 divide-y divide-separator">
          {rows.length > 0 ? rows.map((user) => (
            <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-semibold text-label">{user.name}</p>
                <p className="text-xs text-label-3">{user.email} · desde {dateBR(user.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={user.role === "MASTER" ? "volt" : "neutral"}>{user.role === "MASTER" ? "Responsável" : "Corretor"}</Badge>
                <Badge tone={user.active ? "green" : "red"}>{user.active ? "Ativo" : "Inativo"}</Badge>
              </div>
            </div>
          )) : <EmptyState title="Nenhum usuário" description="Crie o primeiro acesso para a equipe." />}
        </div>
      </div>

      {canManage ? (
        <form onSubmit={create} className="h-fit rounded-group border border-separator bg-surface p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-base font-semibold text-label"><UserPlus size={18} /> Novo acesso</h2>
          <p className="mt-1 text-xs text-label-2">O usuário receberá e-mail e senha para entrar no painel.</p>
          <div className="mt-4 space-y-3">
            <Field label="Nome"><Input name="name" required minLength={2} placeholder="Nome completo" /></Field>
            <Field label="E-mail"><Input name="email" type="email" required placeholder="corretor@imobiliaria.com.br" /></Field>
            <Field label="Senha inicial"><Input name="password" type="text" required minLength={6} defaultValue="123456" /></Field>
            <Field label="Perfil">
              <Select name="role" defaultValue="USER">
                <option value="USER">Corretor</option>
                <option value="MASTER">Responsável</option>
              </Select>
            </Field>
            {error ? <Alert>{error}</Alert> : null}
            {success ? <Alert tone="success">{success}</Alert> : null}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />} Criar acesso
            </Button>
          </div>
        </form>
      ) : (
        <div className="h-fit rounded-group border border-separator bg-surface-2 p-5 text-sm text-label-2">
          Somente o responsável pela imobiliária pode criar novos acessos.
        </div>
      )}
    </div>
  );
}
