import Link from "next/link";
import type { Property } from "@prisma/client";
import { ArrowUpRight, Bath, BedDouble, Car, Ruler } from "lucide-react";
import { SmartImage } from "@/components/public/smart-image";
import { Badge } from "@/components/ui";
import { brl, number, PURPOSE_LABEL, TYPE_LABEL } from "@/lib/format";

export function PropertyCard({ property }: { property: Property }) {
  return (
    <article className="group overflow-hidden rounded-group border border-separator bg-surface shadow-card transition-all duration-200 ease-smooth hover:-translate-y-1 hover:shadow-glass">
      <Link href={`/imoveis/${property.slug}`} className="focus-volt block" aria-label={`Ver detalhes de ${property.title}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
          <SmartImage
            src={property.coverUrl || "/images/placeholder.svg"}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <Badge tone="volt">{PURPOSE_LABEL[property.purpose] ?? property.purpose}</Badge>
            {property.featured ? <Badge tone="neutral">Destaque</Badge> : null}
          </div>
        </div>
      </Link>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-label-3">
          {TYPE_LABEL[property.type] ?? property.type} · {property.neighborhood || property.city}
        </p>
        <h3 className="mt-1 line-clamp-2 text-[17px] font-semibold leading-snug text-label">
          <Link href={`/imoveis/${property.slug}`} className="focus-volt hover:underline">{property.title}</Link>
        </h3>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-label-2">
          {property.bedrooms > 0 ? <span className="inline-flex items-center gap-1"><BedDouble size={15} /> {property.bedrooms} quartos</span> : null}
          {property.bathrooms > 0 ? <span className="inline-flex items-center gap-1"><Bath size={15} /> {property.bathrooms} banhos</span> : null}
          {property.parking > 0 ? <span className="inline-flex items-center gap-1"><Car size={15} /> {property.parking} vagas</span> : null}
          {property.area > 0 ? <span className="inline-flex items-center gap-1"><Ruler size={15} /> {number(property.area)} m²</span> : null}
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-separator pt-4">
          <div>
            <span className="block text-[11px] text-label-3">{property.purpose === "RENT" ? "Aluguel" : "Venda"}</span>
            <span className="tabular text-xl font-bold tracking-tight text-label">{brl(property.price)}</span>
            {property.condoFee > 0 ? (
              <span className="tabular block text-[11px] text-label-3">Cond. {brl(property.condoFee)}</span>
            ) : null}
          </div>
          <Link
            href={`/imoveis/${property.slug}`}
            className="focus-volt inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white transition-transform group-hover:rotate-[-6deg]"
            aria-label="Ver detalhes"
          >
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </article>
  );
}
