"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getStudentIdioma } from "./get-student-idioma";
import type { Idioma } from "./translations";

/**
 * Obtém o idioma do aluno logado a partir da sessão.
 * Para usar diretamente nas páginas Server Component.
 */
export async function getIdiomaFromSession(): Promise<Idioma> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return "PT";
  return getStudentIdioma(session.user.id);
}
