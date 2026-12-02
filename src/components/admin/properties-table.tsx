"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ExternalLink, Pencil, Search, Trash2 } from "lucide-react";
import { Badge, Button, EmptyState, Input } from "@/components/ui";
import { brl, PURPOSE_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

export type PropertyRow = {
  id: string;
  title: string;
  slug: string;
  purpose: string;
  status: string;
  city: string;
  price: number;
  views: number;
  featured: boolean;
};

export function PropertiesTable({ rows }: { rows: PropertyRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(rows);
  const [search, setSearch] = useState("");
  const [purpose, setPurpose] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (purpose && item.purpose !== purpose) return false;
      return !q || item.title.toLowerCase().includes(q) || item.city.toLowerCase().includes(q) || item.slug.includes(q);
    });
  }, [items, search, purpose]);

  async function toggleStatus(item: PropertyRow) {
    setBusy(item.id);
    setError("");
    try {
      const status = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
      const response = await fetch(`/api/admin/properties/${item.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Não foi possível alterar o status.");
      setItems((current) => current.map((row) => (row.id === item.id ? { ...row, status } : row)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(item: PropertyRow) {
    if (!window.confirm(`Excluir "${item.title}"? Esta ação não pode ser desfeita.`)) return;
    setBusy(item.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/properties/${item.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Não foi possível excluir o imóvel.");
      setItems((current) => current.filter((row) => row.id !== item.id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={17} className="absolute left-3 top-3.5 text-label-3" aria-hidden />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por título, cidade ou código" className="pl-10" />
        </div>
        <div className="flex gap-1 rounded-control bg-fill p-1">
          {[
            { value: "", label: "Todos" },
            { value: "SALE", label: "Venda" },
            { value: "RENT", label: "Aluguel" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPurpose(option.value)}
              aria-pressed={purpose === option.value}
              className={cn(
                "focus-volt h-9 rounded-[7px] px-3 text-sm font-medium transition-colors",
                purpose === option.value ? "bg-white text-brand shadow-card" : "text-label-2 hover:text-label",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error ? <p role="alert" className="mb-3 rounded-control bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

      {filtered.length === 0 ? (
        <EmptyState
          title={items.length === 0 ? "Nenhum imóvel cadastrado" : "Nenhum imóvel encontrado"}
          description={items.length === 0 ? "Cadastre o primeiro imóvel para começar a receber contatos." : "Tente outro termo ou filtro."}
          action={<Link href="/admin/imoveis/novo" className="focus-volt inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white">Novo imóvel</Link>}
        />
      ) : (
        <div className="overflow-hidden rounded-group border border-separator bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-separator bg-surface-2 text-xs uppercase tracking-wide text-label-3">
                <tr>
                  <th className="px-4 py-3 font-semibold">Imóvel</th>
                  <th className="px-4 py-3 font-semibold">Finalidade</th>
                  <th className="px-4 py-3 font-semibold">Preço</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-separator">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-2/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/imoveis/${item.id}/editar`} className="focus-volt font-semibold text-label hover:underline">{item.title}</Link>
                      <p className="text-xs text-label-3">{item.city} · {item.views} visualizações{item.featured ? " · destaque" : ""}</p>
                    </td>
                    <td className="px-4 py-3 text-label-2">{PURPOSE_LABEL[item.purpose] ?? item.purpose}</td>
                    <td className="tabular px-4 py-3 font-semibold text-label">{brl(item.price)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={item.status === "PUBLISHED" ? "green" : "neutral"}>
                        {item.status === "PUBLISHED" ? "Publicado" : "Rascunho"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/imoveis/${item.slug}`} target="_blank" title="Ver no site" className="focus-volt inline-flex h-9 w-9 items-center justify-center rounded-[9px] text-label-2 hover:bg-fill hover:text-label"><ExternalLink size={16} /></Link>
                        <Link href={`/admin/imoveis/${item.id}/editar`} title="Editar" className="focus-volt inline-flex h-9 w-9 items-center justify-center rounded-[9px] text-label-2 hover:bg-fill hover:text-label"><Pencil size={16} /></Link>
                        <button type="button" onClick={() => toggleStatus(item)} disabled={busy === item.id} title={item.status === "PUBLISHED" ? "Despublicar" : "Publicar"} className="focus-volt inline-flex h-9 w-9 items-center justify-center rounded-[9px] text-label-2 hover:bg-fill hover:text-label disabled:opacity-40">
                          {item.status === "PUBLISHED" ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button type="button" onClick={() => remove(item)} disabled={busy === item.id} title="Excluir" className="focus-volt inline-flex h-9 w-9 items-center justify-center rounded-[9px] text-red-600 hover:bg-red-50 disabled:opacity-40"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {items.length > 0 ? <p className="mt-3 text-xs text-label-3">{filtered.length} de {items.length} imóveis</p> : null}
    </div>
  );
}
