import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { getStudentIdioma } from "@/lib/i18n/get-student-idioma";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login?error=unauthorized");
  }

  const [avatar, idioma] = await Promise.all([
    prisma.studentAvatar.findUnique({ where: { studentId: session.user.id! } }),
    getStudentIdioma(session.user.id!),
  ]);

  const user = {
    id:    session.user.id!,
    name:  session.user.name  ?? null,
    email: session.user.email ?? null,
    image: avatar?.url        ?? session.user.image ?? null,
    role:  "STUDENT" as const,
    idioma,
  };

  return <AppShell user={user}>{children}</AppShell>;
}
