"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Mail, MessageSquare, Phone, Search } from "lucide-react";
import { Badge, EmptyState, Input, Select } from "@/components/ui";
import { dateBR, LEAD_STATUS_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

export type LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: string;
  createdAt: string;
  propertyTitle: string | null;
  propertySlug: string | null;
};

const statuses = ["NOVO", "EM_CONTATO", "FECHADO", "DESCARTADO"];
const tone: Record<string, "volt" | "green" | "neutral" | "red"> = {
  NOVO: "volt",
  EM_CONTATO: "green",
  FECHADO: "neutral",
  DESCARTADO: "red",
};

export function LeadsClient({ rows }: { rows: LeadRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(rows);
  const [filter, setFilter] = useState("TODOS");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== "TODOS" && item.status !== filter) return false;
      return !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q) || item.message.toLowerCase().includes(q);
    });
  }, [items, filter, search]);

  async function changeStatus(id: string, status: string) {
    setError("");
    const response = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      setError("Não foi possível atualizar o status.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    router.refresh();
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={17} className="absolute left-3 top-3.5 text-label-3" aria-hidden />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome, e-mail ou mensagem" className="pl-10" />
        </div>
        <div className="flex flex-wrap gap-1 rounded-control bg-fill p-1">
          {["TODOS", ...statuses].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={cn(
                "focus-volt h-9 rounded-[7px] px-3 text-sm font-medium transition-colors",
                filter === status ? "bg-white text-brand shadow-card" : "text-label-2 hover:text-label",
              )}
            >
              {status === "TODOS" ? "Todos" : LEAD_STATUS_LABEL[status]}
              {status === "NOVO" ? <span className="ml-1.5 text-xs opacity-70">{items.filter((i) => i.status === "NOVO").length}</span> : null}
            </button>
          ))}
        </div>
      </div>

      {error ? <p role="alert" className="mb-3 rounded-control bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={items.length === 0 ? "Nenhum contato ainda" : "Nenhum contato com esse filtro"}
          description={items.length === 0 ? "As mensagens enviadas pelo site da imobiliária aparecem aqui." : "Tente outro termo ou filtro."}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => (
            <article key={lead.id} className="rounded-group border border-separator bg-surface p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-semibold text-label">
                    <MessageSquare size={17} className="text-label-3" /> {lead.name}
                    <Badge tone={tone[lead.status] ?? "neutral"}>{LEAD_STATUS_LABEL[lead.status] ?? lead.status}</Badge>
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-label-2">
                    <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 hover:underline"><Mail size={14} /> {lead.email}</a>
                    {lead.phone ? <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 hover:underline"><Phone size={14} /> {lead.phone}</a> : null}
                    <span>{dateBR(lead.createdAt)}</span>
                  </div>
                </div>
                <Select
                  value={lead.status}
                  onChange={(event) => changeStatus(lead.id, event.target.value)}
                  className="h-9 w-auto min-w-[150px] text-sm"
                  aria-label={`Status do contato de ${lead.name}`}
                >
                  {statuses.map((status) => <option key={status} value={status}>{LEAD_STATUS_LABEL[status]}</option>)}
                </Select>
              </div>

              {lead.propertyTitle ? (
                <a href={`/imoveis/${lead.propertySlug}`} target="_blank" className="focus-volt mt-3 inline-flex items-center gap-1.5 rounded text-xs font-semibold text-label-2 hover:underline">
                  Imóvel: {lead.propertyTitle} <ExternalLink size={12} />
                </a>
              ) : null}

              <p className="mt-3 whitespace-pre-line rounded-control bg-surface-2 p-3 text-sm leading-relaxed text-label-2">{lead.message}</p>
            </article>
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-label-3">{filtered.length} de {items.length} contatos</p>
    </div>
  );
}
