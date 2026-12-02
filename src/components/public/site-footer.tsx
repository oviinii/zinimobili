import Link from "next/link";
import { MapPin, Mail, Phone } from "lucide-react";
import type { Agency } from "@prisma/client";
import { AgencyBrand } from "@/components/brand";

export function SiteFooter({ agency }: { agency: Agency }) {
  const wa = agency.whatsapp.replace(/\D/g, "");
  return (
    <footer className="mt-20 border-t border-separator bg-brand text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="[&_.text-label]:!text-white [&_.text-label-3]:!text-white/50">
              <AgencyBrand agency={agency} />
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">{agency.tagline || agency.description.slice(0, 140)}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm text-white/70">
              {agency.phone ? (
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={15} aria-hidden /> {agency.phone}
                </span>
              ) : null}
              {agency.email ? (
                <a className="inline-flex items-center gap-1.5 hover:text-volt" href={`mailto:${agency.email}`}>
                  <Mail size={15} aria-hidden /> {agency.email}
                </a>
              ) : null}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-volt">Navegação</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              <li><Link className="hover:text-volt" href="/imoveis?finalidade=SALE">Imóveis à venda</Link></li>
              <li><Link className="hover:text-volt" href="/imoveis?finalidade=RENT">Imóveis para alugar</Link></li>
              <li><Link className="hover:text-volt" href="/sobre">Sobre a imobiliária</Link></li>
              <li><Link className="hover:text-volt" href="/contato">Fale conosco</Link></li>
              <li><Link className="hover:text-volt" href="/login">Área da imobiliária</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-volt">Onde estamos</h3>
            <p className="mt-4 flex gap-2 text-sm leading-relaxed text-white/60">
              <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden />
              {agency.address || "Entre em contato para agendar sua visita."}
            </p>
            {wa ? (
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-10 items-center rounded-full bg-volt px-4 text-sm font-semibold text-brand hover:brightness-95"
              >
                Chamar no WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {agency.name}. Todos os direitos reservados.</span>
          <span>Site feito com <strong className="font-semibold text-volt">ZinImobili</strong></span>
        </div>
      </div>
    </footer>
  );
}
