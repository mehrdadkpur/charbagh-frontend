import { redirect } from "next/navigation";

export default async function LegacyBooksPage({ params }: { params: Promise<{ id: string; courseId: string }> }) {
  const { id, courseId } = await params;
  redirect(`/user/profile/${id}/courses/${courseId}/View`);
}
