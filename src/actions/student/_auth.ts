"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";

export async function requireStudent() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "STUDENT") {
    redirect("/login?error=unauthorized");
  }
  return {
    id:    session.user.id!,
    name:  session.user.name  ?? null,
    email: session.user.email ?? null,
  };
}

export type StudentActionResult<T = void> =
  | { success: true;  data: T; message?: string }
  | { success: false; error: string };
