import { redirect } from "next/navigation";

export default function LegacyInstrumentSongsPage() {
  redirect("/dashboard/book-items");
}
