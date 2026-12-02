"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui";

export function ContactForm({ propertyId, propertyTitle }: { propertyId?: string; propertyTitle?: string }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          message: data.get("message"),
          propertyId: propertyId ?? null,
          website: data.get("website"),
        }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(json.error ?? "Não foi possível enviar. Tente novamente.");
      setSent(true);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-group border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto text-emerald-600" size={32} aria-hidden />
        <h3 className="mt-3 text-lg font-semibold text-emerald-900">Mensagem enviada!</h3>
        <p className="mt-1 text-sm text-emerald-800">Obrigado pelo contato. A imobiliária responde em breve.</p>
        <button onClick={() => setSent(false)} className="focus-volt mt-4 text-sm font-semibold text-emerald-900 underline">
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-group border border-separator bg-surface p-5 sm:p-6">
      <h2 className="text-xl font-semibold text-label">{propertyTitle ? "Interessado neste imóvel?" : "Fale com a imobiliária"}</h2>
      <p className="mt-1 text-sm text-label-2">
        {propertyTitle ? "Deixe seus dados e receba mais informações ou agende uma visita." : "Preencha o formulário e entraremos em contato."}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo">
          <Input name="name" required minLength={2} autoComplete="name" placeholder="Seu nome" />
        </Field>
        <Field label="E-mail">
          <Input name="email" type="email" required autoComplete="email" placeholder="voce@email.com" />
        </Field>
        <Field label="Telefone / WhatsApp">
          <Input name="phone" autoComplete="tel" placeholder="(11) 99999-9999" />
        </Field>
        <div className="hidden" aria-hidden>
          <label htmlFor="website">Deixe este campo vazio</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <Field label="Mensagem" hint={propertyTitle ? `Sobre: ${propertyTitle}` : undefined}>
          <Textarea
            name="message"
            required
            minLength={5}
            rows={4}
            defaultValue={propertyTitle ? `Olá! Tenho interesse no imóvel "${propertyTitle}". Gostaria de mais informações.` : ""}
            placeholder="Como podemos ajudar?"
          />
        </Field>
      </div>

      {error ? <div className="mt-4"><Alert>{error}</Alert></div> : null}

      <Button type="submit" size="lg" className="mt-5 w-full" disabled={sending}>
        {sending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={18} aria-hidden />}
        {sending ? "Enviando..." : "Enviar mensagem"}
      </Button>
      <p className="mt-3 text-center text-[11px] text-label-3">Seus dados são usados apenas para responder ao seu contato.</p>
    </form>
  );
}
