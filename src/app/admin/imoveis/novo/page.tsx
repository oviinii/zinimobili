import { AdminPageHeader } from "@/components/admin/shell";
import { PropertyForm } from "@/components/admin/property-form";

export default function NewPropertyPage() {
  return (
    <>
      <AdminPageHeader eyebrow="Imóveis" title="Cadastrar imóvel" description="Preencha os dados que aparecerão no site da imobiliária." />
      <PropertyForm />
    </>
  );
}
