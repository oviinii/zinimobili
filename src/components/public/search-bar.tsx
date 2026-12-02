"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { TYPE_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SearchBar({ city = "" }: { city?: string }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState("SALE");
  const [type, setType] = useState("");
  const [local, setLocal] = useState(city);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams({ finalidade: purpose });
    if (type) params.set("tipo", type);
    if (local.trim()) params.set("cidade", local.trim());
    router.push(`/imoveis?${params.toString()}`);
  }

  return (
    <form onSubmit={submit} className="glass rounded-[26px] p-2.5" aria-label="Buscar imóveis">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="flex gap-1 rounded-full bg-fill p-1 sm:w-[210px]" role="group" aria-label="Finalidade">
          {[
            { value: "SALE", label: "Comprar" },
            { value: "RENT", label: "Alugar" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPurpose(option.value)}
              aria-pressed={purpose === option.value}
              className={cn(
                "focus-volt h-10 flex-1 rounded-full text-sm font-semibold transition-all",
                purpose === option.value ? "bg-white text-brand shadow-card" : "text-label-2 hover:text-label",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label className="flex h-[50px] flex-1 items-center gap-2.5 rounded-control bg-fill px-3.5">
          <MapPin size={19} className="shrink-0 text-label-3" aria-hidden />
          <span className="sr-only">Cidade ou bairro</span>
          <input
            value={local}
            onChange={(event) => setLocal(event.target.value)}
            placeholder="Cidade ou bairro"
            className="h-full w-full bg-transparent text-[15px] font-medium text-label outline-none placeholder:text-label-3"
          />
        </label>

        <label className="h-[50px] sm:w-[190px]">
          <span className="sr-only">Tipo de imóvel</span>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="focus-volt h-full w-full rounded-control bg-fill px-3.5 text-[15px] font-medium text-label outline-none"
          >
            <option value="">Todos os tipos</option>
            {Object.entries(TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="focus-volt inline-flex h-[50px] items-center justify-center gap-2 rounded-control bg-brand px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-press"
        >
          <Search size={18} aria-hidden /> Buscar
        </button>
      </div>
    </form>
  );
}
