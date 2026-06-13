"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized: apenas administradores podem executar esta ação.");
  }
  return session;
}

export type ActionResult<T = void> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string };
