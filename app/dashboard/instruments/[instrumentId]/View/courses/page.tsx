import { redirect } from "next/navigation";

export default function LegacyInstrumentCoursesPage() {
  redirect("/dashboard/lesson-assignments");
}
