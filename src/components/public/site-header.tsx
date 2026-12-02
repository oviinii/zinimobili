import Link from "next/link";
import type { Agency } from "@prisma/client";
import { AgencyBrand } from "@/components/brand";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Início" },
  { href: "/imoveis?finalidade=SALE", label: "Comprar" },
  { href: "/imoveis?finalidade=RENT", label: "Alugar" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export function SiteHeader({ agency, current }: { agency: Agency; current?: string }) {
  const wa = agency.whatsapp.replace(/\D/g, "");
  return (
    <header className="sticky top-0 z-40 border-b border-separator bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <AgencyBrand agency={agency} href="/" />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {links.map((link) => {
            const active = current === link.href.split("?")[0] && !link.href.includes("?");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "focus-volt rounded-full px-3.5 py-2 text-sm font-medium text-label-2 transition-colors hover:bg-fill hover:text-label",
                  active && "bg-brand-tint font-semibold text-label",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {wa ? (
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-volt hidden h-10 items-center rounded-full border border-separator px-4 text-sm font-semibold text-label transition-colors hover:bg-surface-2 sm:inline-flex"
            >
              Falar no WhatsApp
            </a>
          ) : null}
          <Link
            href="/login"
            className="focus-volt inline-flex h-10 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-press"
          >
            Área da imobiliária
          </Link>
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-separator px-4 py-2 md:hidden" aria-label="Navegação mobile">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="focus-volt shrink-0 rounded-full px-3 py-1.5 text-sm text-label-2 hover:bg-fill">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
