import { redirect } from "next/navigation";

export default function LegacyCourseBooksPage() {
  redirect("/dashboard/books");
}
