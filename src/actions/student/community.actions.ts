"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { prisma } from "@/lib/db/prisma";

export async function getApprovedCommunityPosts(appId: string) {
  const session = await getServerSession(authOptions);
  const studentId = session?.user?.id ?? null;

  const posts = await prisma.appCommunityPost.findMany({
    where: { appId, status: "APPROVED" },
    include: {
      student: {
        include: {
          profile: { select: { firstName: true, lastName: true } },
          avatar:  { select: { url: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return posts.map((p) => ({
    id:        p.id,
    body:      p.body,
    image1Url: p.image1Url,
    image2Url: p.image2Url,
    createdAt: p.createdAt,
    isOwn:     p.studentId === studentId,
    student: {
      name:      `${p.student.profile?.firstName ?? ""} ${p.student.profile?.lastName ?? ""}`.trim() || "Membro",
      avatarUrl: p.student.avatar?.url ?? null,
    },
  }));
}

export type CommunityResult<T = undefined> =
  | { success: true;  data: T;    message?: string }
  | { success: false; error: string };

const PostSchema = z.object({
  appId:     z.string().min(1),
  body:      z.string().min(1, "Escreva algo antes de publicar.").max(1000, "Máximo 1000 caracteres."),
  image1Url: z.string().optional(),
  image2Url: z.string().optional(),
});

export async function createCommunityPost(input: {
  appId:     string;
  body:      string;
  image1Url?: string;
  image2Url?: string;
}): Promise<CommunityResult<{ id: string }>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "STUDENT") {
      return { success: false, error: "Não autorizado." };
    }

    const data = PostSchema.parse(input);

    const post = await prisma.appCommunityPost.create({
      data: {
        appId:     data.appId,
        studentId: session.user.id,
        body:      data.body,
        image1Url: data.image1Url || null,
        image2Url: data.image2Url || null,
        status:    "PENDING",
      },
    });

    revalidatePath(`/student/app/${data.appId}/comunidade`);
    return { success: true, data: { id: post.id }, message: "Publicação enviada para aprovação!" };
  } catch (e) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    return { success: false, error: "Erro ao publicar." };
  }
}
