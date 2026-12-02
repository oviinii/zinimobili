"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Alert, Button, Field, Input } from "@/components/ui";

export function LoginForm({ showSlug = false, suggestedSlug }: { showSlug?: boolean; suggestedSlug?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          password: data.get("password"),
          slug: showSlug || suggestedSlug ? data.get("slug") ?? suggestedSlug : undefined,
        }),
      });
      const json = (await response.json()) as { error?: string; redirect?: string };
      if (!response.ok) throw new Error(json.error ?? "Não foi possível entrar.");
      router.push(json.redirect ?? "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <Field label="E-mail">
        <Input name="email" type="email" required autoComplete="email" placeholder="voce@imobiliaria.com.br" />
      </Field>
      <Field label="Senha">
        <Input name="password" type="password" required minLength={6} autoComplete="current-password" placeholder="Sua senha" />
      </Field>
      {showSlug || suggestedSlug ? (
        <Field label="Slug da imobiliária" hint="Necessário quando você acessa pelo domínio genérico.">
          <Input name="slug" required defaultValue={suggestedSlug} placeholder="imobiliaria-exemplo" />
        </Field>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}
      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? <Loader2 size={18} className="animate-spin" /> : null}
        {loading ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
