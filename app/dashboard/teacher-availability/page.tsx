import { redirect } from "next/navigation";

export default function LegacyTeacherRoute() {
  redirect("/teacher/availability");
}
