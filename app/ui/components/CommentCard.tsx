"use client";

import type { IComment } from "@/lib/types";

export default function CommentCard({ comment }: { comment: IComment }) {
  return (
    <article className="flex min-h-48 w-full flex-col justify-between gap-5 rounded-xl border border-border-default bg-surface-raised p-6">
      <p className="text-center text-base leading-8 text-content-secondary">{comment.text}</p>
      <div className="flex items-center justify-between border-t border-border-default pt-3 text-xs text-content-muted">
        <span>دیدگاه تأییدشده</span>
        <span>چهارباغ</span>
      </div>
    </article>
  );
}
