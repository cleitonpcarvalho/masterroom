import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import bcrypt from "bcryptjs";

/**
 * Rota de setup único — cria um admin no banco.
 * Protegida pelo CRON_SECRET para evitar uso indevido.
 * Só funciona se não existir nenhum admin ainda.
 */
export async function POST(req: NextRequest) {
  const token = req.headers.get("x-setup-token");

  if (!token || token !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.adminUser.findFirst();
  if (existing) {
    return NextResponse.json({ error: "Admin já existe." }, { status: 400 });
  }

  const body = await req.json() as { email?: string; password?: string; name?: string };
  const { email, password, name } = body;

  if (!email || !password) {
    return NextResponse.json({ error: "email e password são obrigatórios." }, { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 12);

  const admin = await prisma.adminUser.create({
    data: {
      email,
      password: hashed,
      name:     name ?? "Admin",
      role:     "SUPER_ADMIN",
      isActive: true,
    },
  });

  return NextResponse.json({ success: true, id: admin.id, email: admin.email });
}
