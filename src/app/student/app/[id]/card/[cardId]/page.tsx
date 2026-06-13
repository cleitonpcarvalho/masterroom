import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { AppCardViewer } from "@/components/student/app/AppCardViewer";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string; cardId: string };
}

export default async function AppCardPage({ params }: Props) {
  const card = await prisma.appCard.findFirst({
    where: { id: params.cardId, appId: params.id, isActive: true },
    select: {
      id:               true,
      title:            true,
      description:      true,
      imageUrl:         true,
      videoUrl:         true,
      videoTitle:       true,
      videoDescription: true,
      pdfUrl:           true,
    },
  });

  if (!card) notFound();

  return <AppCardViewer card={card} />;
}
