import Image from "next/image";
import Link from "next/link";
import { Instrument } from "@/lib/types";
import { API_BASE_URL } from "@/lib/config";

function resolveImage(url: string | null | undefined) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export default function InstrumentCard({ instrument }: { instrument: Instrument }) {
  const imageUrl = resolveImage(instrument.imageUrl);

  return (
    <Link
      href={`/instruments/${instrument.id}`}
      className="group flex min-h-44 items-center gap-4 rounded-3xl border border-border-default bg-surface-raised p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-elf/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20 sm:min-h-48 sm:p-5"
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <h3 className="text-xl font-MorabbaBold text-content-primary sm:text-2xl">{instrument.name}</h3>
        {instrument.englishName && <p dir="ltr" className="text-xs text-content-muted">{instrument.englishName}</p>}
        <span className="mt-2 inline-flex items-center gap-2 text-sm font-DanaMedium text-elf dark:text-mango">
          آشنایی با ساز
          <span aria-hidden="true">←</span>
        </span>
      </div>
      {imageUrl ? (
        <div className="flex size-28 shrink-0 items-center justify-center rounded-2xl bg-surface-subtle p-2 sm:size-36">
          <Image
            src={imageUrl}
            alt={`ساز ${instrument.name}`}
            width={144}
            height={144}
            unoptimized={imageUrl.startsWith("http")}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
          />
        </div>
      ) : (
        <div aria-hidden="true" className="flex size-28 shrink-0 items-center justify-center rounded-2xl bg-surface-subtle text-4xl text-elf/60 sm:size-36">♫</div>
      )}
    </Link>
  );
}
