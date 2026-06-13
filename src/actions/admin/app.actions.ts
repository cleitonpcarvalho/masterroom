"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "./_auth";

// ── Helpers ────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function revalidate() {
  revalidatePath("/admin/aplicativos");
  revalidatePath("/student/apps");
}

// ── App CRUD ───────────────────────────────────────────────────────────────

export async function getApps() {
  await requireAdmin();
  return prisma.app.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { banners: true, cards: true } },
    },
  });
}

export async function getAppById(id: string) {
  await requireAdmin();
  return prisma.app.findUnique({
    where: { id },
    include: {
      banners: { orderBy: { sortOrder: "asc" } },
      cards:   { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function createApp(data: {
  name:          string;
  description?:  string;
  imageUrl?:     string;
  isActive?:     boolean;
  isPublished?:  boolean;
}) {
  await requireAdmin();
  if (!data.name?.trim()) return { success: false, error: "Nome obrigatório." };

  const base = slugify(data.name);
  let slug   = base;
  let n      = 1;
  while (await prisma.app.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`;
  }

  const app = await prisma.app.create({
    data: {
      name:        data.name.trim(),
      slug,
      description: data.description?.trim() || null,
      imageUrl:    data.imageUrl?.trim()    || null,
      isActive:    data.isActive    ?? true,
      isPublished: data.isPublished ?? false,
    },
  });

  revalidate();
  return { success: true, data: app };
}

export async function updateApp(id: string, data: {
  name?:          string;
  description?:   string;
  imageUrl?:      string;
  fieldId?:       string | null;
  level?:         number;
  checkoutUrl?:   string | null;
  stripePriceId?: string | null;
  sortOrder?:     number;
  isPublished?:   boolean;
  isActive?:      boolean;
}) {
  await requireAdmin();
  await prisma.app.update({
    where: { id },
    data: {
      name:          data.name?.trim()          ?? undefined,
      description:   data.description?.trim()   || null,
      imageUrl:      data.imageUrl?.trim()      || null,
      fieldId:       data.fieldId               ?? undefined,
      level:         data.level                 ?? undefined,
      checkoutUrl:   data.checkoutUrl?.trim()   || null,
      stripePriceId: data.stripePriceId?.trim() || null,
      sortOrder:     data.sortOrder             ?? undefined,
      isPublished:   data.isPublished           ?? undefined,
      isActive:      data.isActive              ?? undefined,
    },
  });
  revalidate();
  return { success: true };
}

export async function getFieldsForSelect() {
  await requireAdmin();
  return prisma.field.findMany({
    where:   { isActive: true },
    select:  { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

export async function deleteApp(id: string) {
  await requireAdmin();
  await prisma.app.delete({ where: { id } });
  revalidate();
  return { success: true };
}

// ── AppBanner CRUD ─────────────────────────────────────────────────────────

export async function createBanner(appId: string, data: {
  imageUrl: string;
  linkUrl?: string;
  sortOrder?: number;
}) {
  await requireAdmin();
  if (!data.imageUrl?.trim()) return { success: false, error: "URL da imagem obrigatória." };

  await prisma.appBanner.create({
    data: {
      appId,
      imageUrl:  data.imageUrl.trim(),
      linkUrl:   data.linkUrl?.trim() || null,
      sortOrder: data.sortOrder ?? 0,
    },
  });
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

export async function updateBanner(id: string, appId: string, data: {
  imageUrl?: string;
  linkUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  await requireAdmin();
  await prisma.appBanner.update({
    where: { id },
    data: {
      imageUrl:  data.imageUrl?.trim(),
      linkUrl:   data.linkUrl?.trim() || null,
      sortOrder: data.sortOrder,
      isActive:  data.isActive,
    },
  });
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

export async function deleteBanner(id: string, appId: string) {
  await requireAdmin();
  await prisma.appBanner.delete({ where: { id } });
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

// ── AppCard CRUD ───────────────────────────────────────────────────────────

export async function createCard(appId: string, data: {
  imageUrl:         string;
  title:            string;
  description?:     string;
  videoUrl?:        string;
  videoTitle?:      string;
  videoDescription?:string;
  pdfUrl?:          string;
  sortOrder?:       number;
}) {
  await requireAdmin();
  if (!data.imageUrl?.trim()) return { success: false, error: "URL da imagem obrigatória." };
  if (!data.title?.trim())    return { success: false, error: "Título obrigatório." };

  await prisma.appCard.create({
    data: {
      appId,
      imageUrl:         data.imageUrl.trim(),
      title:            data.title.trim(),
      description:      data.description?.trim()       || null,
      videoUrl:         data.videoUrl?.trim()          || null,
      videoTitle:       data.videoTitle?.trim()        || null,
      videoDescription: data.videoDescription?.trim()  || null,
      pdfUrl:           data.pdfUrl?.trim()            || null,
      sortOrder:        data.sortOrder ?? 0,
    },
  });
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

export async function updateCard(id: string, appId: string, data: {
  imageUrl?:         string;
  title?:            string;
  description?:      string;
  videoUrl?:         string;
  videoTitle?:       string;
  videoDescription?: string;
  pdfUrl?:           string;
  sortOrder?:        number;
  isActive?:         boolean;
}) {
  await requireAdmin();
  await prisma.appCard.update({
    where: { id },
    data: {
      imageUrl:         data.imageUrl?.trim()          ?? undefined,
      title:            data.title?.trim()             ?? undefined,
      description:      data.description?.trim()       || null,
      videoUrl:         data.videoUrl?.trim()          || null,
      videoTitle:       data.videoTitle?.trim()        || null,
      videoDescription: data.videoDescription?.trim()  || null,
      pdfUrl:           data.pdfUrl?.trim()            || null,
      sortOrder:        data.sortOrder,
      isActive:         data.isActive,
    },
  });
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

export async function reorderCards(appId: string, orderedIds: string[]) {
  await requireAdmin();
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.appCard.update({ where: { id }, data: { sortOrder: index } })
    )
  );
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

export async function deleteCard(id: string, appId: string) {
  await requireAdmin();
  await prisma.appCard.delete({ where: { id } });
  revalidatePath(`/admin/aplicativos/${appId}`);
  return { success: true };
}

// ── Student queries ────────────────────────────────────────────────────────

export async function getActiveApps() {
  return prisma.app.findMany({
    where:   { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getAppForStudent(id: string) {
  const app = await prisma.app.findUnique({
    where:   { id, isActive: true },
    include: {
      banners: {
        where:   { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      cards: {
        where:   { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!app) return null;

  const cardsWithUrls = app.cards.map((card) => ({
    ...card,
    destUrl: `/student/app/${id}/card/${card.id}`,
  }));

  return { ...app, cards: cardsWithUrls };
}

// ── Destination selectors (for admin forms) ────────────────────────────────

export async function getDestinationOptions() {
  await requireAdmin();
  const [courses, modules, lessons] = await Promise.all([
    prisma.course.findMany({
      where:   { isActive: true },
      orderBy: { title: "asc" },
      select:  { id: true, title: true },
    }),
    prisma.module.findMany({
      orderBy: { title: "asc" },
      select:  { id: true, title: true, course: { select: { title: true } } },
    }),
    prisma.lesson.findMany({
      orderBy: { title: "asc" },
      select:  { id: true, title: true, module: { select: { title: true, course: { select: { title: true } } } } },
    }),
  ]);
  return { courses, modules, lessons };
}
