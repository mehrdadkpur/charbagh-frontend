import { redirect } from "next/navigation";

export default function LegacySongsPage() {
  redirect("/dashboard/book-items");
}
