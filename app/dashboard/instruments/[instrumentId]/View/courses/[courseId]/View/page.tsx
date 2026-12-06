import { redirect } from "next/navigation";

export default function LegacyInstrumentCoursePage() {
  redirect("/dashboard/lesson-assignments");
}
