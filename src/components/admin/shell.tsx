import type { Agency, User } from "@prisma/client";
import { Monogram } from "@/components/brand";
import { AdminNav, PublicSiteLink } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";

export function AdminShell({
  agency,
  user,
  children,
}: {
  agency: Agency;
  user: User;
  children: React.ReactNode;
}) {
  const name = user.name.split(" ")[0] ?? user.name;
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="border-b-4 border-volt bg-brand text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-[250px] lg:border-b-0 lg:border-r lg:border-white/10">
        <div className="flex items-center gap-3 px-5 py-5 lg:py-6">
          <Monogram label={agency.name} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{agency.name}</p>
            <p className="truncate text-[11px] text-white/50">Painel da imobiliária</p>
          </div>
        </div>

        <AdminNav />

        <div className="hidden border-t border-white/10 px-5 py-5 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
          <p className="text-xs font-semibold text-white">{name}</p>
          <p className="mt-0.5 truncate text-[11px] text-white/45">{user.email}</p>
          <LogoutButton className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-control bg-white/10 text-xs font-semibold text-white hover:bg-white/15" />
        </div>

        <div className="border-t border-white/10 px-5 py-3 lg:hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/60">{name} · {user.email}</span>
            <LogoutButton className="focus-volt inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white/80 hover:bg-white/10" />
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 lg:ml-[250px]">
        <div className="border-b border-separator bg-surface px-5 py-3 lg:hidden">
          <PublicSiteLink />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-[11px] font-bold uppercase tracking-[.18em] text-label-3">{eyebrow}</p> : null}
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-label sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-label-2">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}
