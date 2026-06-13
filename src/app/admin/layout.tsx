import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    redirect("/login?error=unauthorized");
  }

  const user = {
    id:        session.user.id,
    name:      session.user.name  ?? null,
    email:     session.user.email ?? null,
    image:     session.user.image ?? null,
    role:      session.user.role  as "ADMIN" | "STUDENT",
    adminRole: session.user.adminRole,
  };

  return <AppShell user={user}>{children}</AppShell>;
}
