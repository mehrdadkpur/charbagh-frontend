import { redirect } from "next/navigation";

export default function LegacyAddCoursePage() {
  redirect("/dashboard/lesson-assignments");
}
