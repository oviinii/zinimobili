"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Home, LayoutDashboard, MapPin, MessageSquare, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { href: "/admin/imoveis", label: "Imóveis", icon: Home },
  { href: "/admin/leads", label: "Contatos", icon: MessageSquare },
  { href: "/admin/usuarios", label: "Equipe", icon: Users },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-2 lg:flex-col lg:overflow-visible lg:px-3" aria-label="Menu do painel">
      {nav.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "focus-volt inline-flex h-10 shrink-0 items-center gap-3 rounded-full px-3.5 text-sm font-medium text-white/60 transition-colors hover:bg-white/10 hover:text-white",
              active && "bg-volt/15 font-semibold text-volt ring-1 ring-inset ring-volt/30",
            )}
          >
            <item.icon size={18} aria-hidden /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PublicSiteLink() {
  return (
    <Link href="/" target="_blank" className="focus-volt inline-flex items-center gap-1.5 text-xs font-semibold text-label-2">
      <Building2 size={15} /> Ver site público <MapPin size={12} />
    </Link>
  );
}
