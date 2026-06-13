import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { AppPlayer } from "@/components/student/app/AppPlayer";

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login?error=unauthorized");
  }

  const avatar = await prisma.studentAvatar.findUnique({
    where: { studentId: session.user.id! },
  });

  const user = {
    id:    session.user.id!,
    name:  session.user.name  ?? null,
    email: session.user.email ?? null,
    image: avatar?.url        ?? session.user.image ?? null,
  };

  return (
    <AppPlayer appId={params.id} user={user}>
      {children}
    </AppPlayer>
  );
}
