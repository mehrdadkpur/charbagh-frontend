import { redirect } from "next/navigation";

export default function LegacyCourseDetailsPage() {
  redirect("/dashboard/lesson-assignments");
}
