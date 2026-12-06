import { redirect } from "next/navigation";

export default function LegacyInstrumentBookPage() {
  redirect("/dashboard/book-items");
}
