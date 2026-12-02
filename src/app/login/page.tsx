import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { brandStyle, Monogram } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
import { resolveAgency } from "@/lib/tenant";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ ag?: string }> }) {
  const { ag } = await searchParams;
  const agency = await resolveAgency(ag);
  return (
    <main style={brandStyle(agency)} className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-brand px-4 py-12">
      <div
        aria-hidden
        className="absolute inset-0 opacity-[.12]"
        style={{ backgroundImage: "radial-gradient(var(--volt) 1px, transparent 1px)", backgroundSize: "24px 24px" }}
      />
      <div className="relative w-full max-w-[420px]">
        <div className="mb-6 flex items-center gap-3">
          <Monogram label={agency?.name ?? "ZinImobili"} size={44} />
          <div>
            <p className="text-base font-bold text-white">{agency?.name ?? "ZinImobili"}</p>
            <p className="text-xs text-white/50">Acesso ao painel</p>
          </div>
        </div>

        <div className="rounded-[26px] border border-white/10 bg-white p-6 shadow-glass sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-label">Entre na sua conta</h1>
          <p className="mt-1.5 text-sm text-label-2">Gerencie os imóveis e responda aos contatos da imobiliária.</p>
          <LoginForm showSlug={!agency} suggestedSlug={ag} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/50">
          <Link href="/" className="focus-volt inline-flex items-center gap-1.5 rounded hover:text-volt"><ArrowLeft size={14} /> Voltar ao site</Link>
          <Link href="/plataforma" className="focus-volt rounded hover:text-volt">Sou dono da plataforma</Link>
        </div>
        <p className="mt-4 text-center text-[11px] text-white/35">Demo local: demo@imobiliariaexemplo.com · senha 123456</p>
      </div>
    </main>
  );
}
