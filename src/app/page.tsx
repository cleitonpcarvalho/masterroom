import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  if (session.user.role === "ADMIN") redirect("/admin/dashboard");
  if (session.user.role === "STUDENT") redirect("/student/dashboard");

  redirect("/login");
}
