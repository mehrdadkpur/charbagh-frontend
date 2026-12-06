import { redirect } from "next/navigation";

export default function LegacyCoursesPage() {
  redirect("/dashboard/lesson-assignments");
}
