import { AdminPageHeader } from "@/components/admin/shell";
import { AgencyForm } from "@/components/admin/agency-form";
import { requireAgencyContext } from "@/lib/auth";

export default async function AdminSettingsPage() {
  const context = await requireAgencyContext();
  if (!context) return null;

  const { agency, user } = context;
  return (
    <>
      <AdminPageHeader eyebrow="Personalização" title="Configurações" description="Os dados e as cores que aparecem no site da imobiliária." />
      {user.role === "MASTER" ? (
        <AgencyForm
          initial={{
            name: agency.name,
            tagline: agency.tagline,
            description: agency.description,
            phone: agency.phone,
            email: agency.email,
            whatsapp: agency.whatsapp,
            address: agency.address,
            logoUrl: agency.logoUrl,
            primary: agency.primary,
            accent: agency.accent,
          }}
        />
      ) : (
        <p className="rounded-group border border-separator bg-surface p-6 text-sm text-label-2">Somente o responsável pela imobiliária pode alterar as configurações.</p>
      )}
    </>
  );
}
