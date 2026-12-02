import { Mail, MapPin, Phone } from "lucide-react";
import { brandStyle } from "@/components/brand";
import { ContactForm } from "@/components/public/contact-form";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { resolveAgency } from "@/lib/tenant";

export default async function ContactPage() {
  const agency = await resolveAgency();
  if (!agency) return <main className="p-10 text-center"><h1 className="text-2xl font-bold">Imobiliária não encontrada</h1></main>;

  const wa = agency.whatsapp.replace(/\D/g, "");
  return (
    <div style={brandStyle(agency)} className="min-h-dvh">
      <SiteHeader agency={agency} current="/contato" />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-label-3">Contato</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-label">Estamos por aqui</h1>
        <p className="mt-3 max-w-xl text-label-2">Preencha o formulário ou use um dos canais abaixo. Respondemos o mais breve possível.</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div className="space-y-4">
            {agency.phone ? (
              <a href={`tel:${agency.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 rounded-group border border-separator bg-surface p-4 hover:bg-surface-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand text-volt"><Phone size={18} /></span>
                <span><span className="block text-xs text-label-3">Telefone</span><span className="text-sm font-semibold text-label">{agency.phone}</span></span>
              </a>
            ) : null}
            {agency.email ? (
              <a href={`mailto:${agency.email}`} className="flex items-center gap-3 rounded-group border border-separator bg-surface p-4 hover:bg-surface-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand text-volt"><Mail size={18} /></span>
                <span><span className="block text-xs text-label-3">E-mail</span><span className="text-sm font-semibold text-label">{agency.email}</span></span>
              </a>
            ) : null}
            {agency.address ? (
              <div className="flex items-center gap-3 rounded-group border border-separator bg-surface p-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand text-volt"><MapPin size={18} /></span>
                <span><span className="block text-xs text-label-3">Endereço</span><span className="text-sm font-semibold text-label">{agency.address}</span></span>
              </div>
            ) : null}
            {wa ? (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="focus-volt flex h-12 items-center justify-center rounded-full bg-volt text-sm font-bold text-brand hover:brightness-95">
                Chamar no WhatsApp
              </a>
            ) : null}
          </div>

          <ContactForm />
        </div>
      </main>
      <SiteFooter agency={agency} />
    </div>
  );
}
