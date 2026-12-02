import { AdminPageHeader } from "@/components/admin/shell";
import { UsersClient, type UserRow } from "@/components/admin/users-client";
import { requireAgencyContext } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminUsersPage() {
  const context = await requireAgencyContext();
  if (!context) return null;

  const users = await prisma.user.findMany({
    where: { agencyId: context.agency.id },
    orderBy: { createdAt: "asc" },
  });

  const rows: UserRow[] = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    createdAt: user.createdAt.toISOString(),
  }));

  return (
    <>
      <AdminPageHeader eyebrow="Acesso" title="Equipe" description="Gerencie quem pode cadastrar imóveis e responder contatos." />
      <UsersClient rows={rows} canManage={context.user.role === "MASTER"} />
    </>
  );
}
