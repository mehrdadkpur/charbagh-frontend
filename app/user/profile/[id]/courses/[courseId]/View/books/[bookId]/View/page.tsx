import { redirect } from "next/navigation";

export default function LegacyBookDetailsPage() {
  redirect("/dashboard/book-items");
}
