import { getApprovedCommunityPosts } from "@/actions/student/community.actions";
import { CommunityFeed } from "@/components/student/app/CommunityFeed";
import { CommunityForm } from "@/components/student/app/CommunityForm";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function AppComunidadePage({ params }: Props) {
  const posts = await getApprovedCommunityPosts(params.id);

  return (
    <div className="flex flex-col pb-6">
      {/* Section title */}
      <div className="px-4 pt-5 pb-3 border-b border-border-subtle">
        <h1 className="text-base font-bold text-content-primary">Comunidade</h1>
        <p className="text-xs text-content-muted mt-0.5">
          Partilhe a sua experiência com outros membros
        </p>
      </div>

      {/* Formulário de nova publicação */}
      <CommunityForm appId={params.id} />

      {/* Feed de publicações aprovadas */}
      {posts.length > 0 && (
        <div className="mt-4 px-4">
          <div className="border-t border-border-subtle pt-4">
            <CommunityFeed posts={posts} />
          </div>
        </div>
      )}
    </div>
  );
}
