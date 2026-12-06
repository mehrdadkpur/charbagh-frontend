import { redirect } from "next/navigation";

export default function LegacyInstrumentBooksPage() {
  redirect("/dashboard/books");
}
