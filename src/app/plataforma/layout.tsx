import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Monogram } from "@/components/brand";
import { LogoutButton } from "@/components/admin/logout-button";
import { requirePlatformAdmin } from "@/lib/auth";

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePlatformAdmin();
  if (!admin) redirect("/login");

  return (
    <div className="min-h-dvh">
      <header className="border-b-4 border-volt bg-brand text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Monogram label="ZI" />
            <div>
              <p className="text-sm font-bold">ZinImobili</p>
              <p className="text-[11px] text-white/50">Painel da plataforma</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="focus-volt hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white/70 hover:bg-white/10 sm:inline-flex"><ArrowLeft size={14} /> Site</Link>
            <LogoutButton className="focus-volt inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-semibold hover:bg-white/15" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
