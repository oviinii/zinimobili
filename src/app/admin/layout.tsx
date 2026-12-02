import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";
import { requireAgencyContext } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const context = await requireAgencyContext();
  if (!context) redirect("/admin/login");

  return (
    <AdminShell agency={context.agency} user={context.user}>
      {children}
    </AdminShell>
  );
}
