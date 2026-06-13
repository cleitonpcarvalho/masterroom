"use client";

import { useState } from "react";
import { MessageSquare, Users } from "lucide-react";
import { CommentModerationList } from "./CommentModerationList";
import { CommunityModerationList } from "./CommunityModerationList";
import type { CommunityPostItem } from "@/actions/admin/community.actions";

type CourseComment = {
  id:         string;
  content:    string;
  status:     "PENDING" | "APPROVED" | "REJECTED";
  adminReply: string | null;
  createdAt:  Date;
  lesson:  { id: string; title: string; module: { course: { title: string } } };
  student: { profile: { firstName: string; lastName: string } | null };
};

interface Props {
  coursesPending:    CourseComment[];
  coursesApproved:   CourseComment[];
  coursesRejected:   CourseComment[];
  communityPending:  CommunityPostItem[];
  communityApproved: CommunityPostItem[];
  communityRejected: CommunityPostItem[];
}

export function CommentModerationTabs({
  coursesPending,
  coursesApproved,
  coursesRejected,
  communityPending,
  communityApproved,
  communityRejected,
}: Props) {
  const [section, setSection] = useState<"courses" | "community">("courses");

  return (
    <div className="space-y-4">
      {/* Section tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-surface-interactive border border-border-subtle w-fit">
        <button
          onClick={() => setSection("courses")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            section === "courses"
              ? "bg-surface-raised text-content-primary shadow-sm"
              : "text-content-muted hover:text-content-primary"
          }`}
        >
          <MessageSquare size={14} />
          Comentários Cursos
          {coursesPending.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-warning text-white text-xs leading-none">
              {coursesPending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setSection("community")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            section === "community"
              ? "bg-surface-raised text-content-primary shadow-sm"
              : "text-content-muted hover:text-content-primary"
          }`}
        >
          <Users size={14} />
          Comunidade Aplicativo
          {communityPending.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-warning text-white text-xs leading-none">
              {communityPending.length}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      {section === "courses" ? (
        <CommentModerationList
          pending={coursesPending}
          approved={coursesApproved}
          rejected={coursesRejected}
        />
      ) : (
        <CommunityModerationList
          pending={communityPending}
          approved={communityApproved}
          rejected={communityRejected}
        />
      )}
    </div>
  );
}
