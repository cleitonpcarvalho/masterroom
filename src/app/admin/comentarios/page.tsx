import { requireAdmin } from "@/actions/admin/_auth";
import { getAllComments } from "@/actions/admin/comment.actions";
import { getCommunityPosts } from "@/actions/admin/community.actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { MessageSquare, Users } from "lucide-react";
import { CommentModerationTabs } from "@/components/admin/comentarios/CommentModerationTabs";

export const metadata = { title: "Comentários" };
export const dynamic  = "force-dynamic";

export default async function ComentariosPage() {
  await requireAdmin();

  const [
    coursesPending,
    coursesApproved,
    coursesRejected,
    communityPending,
    communityApproved,
    communityRejected,
  ] = await Promise.all([
    getAllComments("PENDING"),
    getAllComments("APPROVED"),
    getAllComments("REJECTED"),
    getCommunityPosts("PENDING"),
    getCommunityPosts("APPROVED"),
    getCommunityPosts("REJECTED"),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comentários"
        description="Modere os comentários dos alunos nas aulas e as publicações da Comunidade."
      />

      {/* Stats */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-warning/10 border border-warning/20">
          <MessageSquare size={14} className="text-warning" />
          <span className="text-sm font-medium text-warning">
            {coursesPending.length} aula{coursesPending.length !== 1 ? "s" : ""} pendente{coursesPending.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-warning/10 border border-warning/20">
          <Users size={14} className="text-warning" />
          <span className="text-sm font-medium text-warning">
            {communityPending.length} comunidade pendente{communityPending.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      <CommentModerationTabs
        coursesPending={coursesPending}
        coursesApproved={coursesApproved}
        coursesRejected={coursesRejected}
        communityPending={communityPending}
        communityApproved={communityApproved}
        communityRejected={communityRejected}
      />
    </div>
  );
}
