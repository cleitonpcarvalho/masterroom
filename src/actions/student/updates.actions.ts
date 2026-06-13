"use server";

import { prisma } from "@/lib/db/prisma";

export async function getPublishedUpdates(appId: string) {
  const now = new Date();
  return prisma.appUpdate.findMany({
    where: {
      appId,
      isActive:  true,
      publishAt: { lte: now },
    },
    orderBy: [{ sortOrder: "asc" }, { publishAt: "desc" }],
    select: {
      id:        true,
      title:     true,
      body:      true,
      imageUrl:  true,
      linkUrl:   true,
      publishAt: true,
    },
  });
}
