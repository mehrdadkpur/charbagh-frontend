import { redirect } from "next/navigation";

export default function LegacyAddBookPage() {
  redirect("/dashboard/books");
}
