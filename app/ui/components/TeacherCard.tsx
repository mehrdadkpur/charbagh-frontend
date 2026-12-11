import Image from "next/image";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/config";
import type { PublicTeacher } from "@/lib/contentTypes";

function resolveProfileImage(url: string | null) {
  if (!url) return "/images/avatar.png";
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${API_BASE_URL}${url}`;
  return `${API_BASE_URL}/${url}`;
}

function TeacherCard({ teacher }: { teacher: PublicTeacher }) {
  const imageUrl = resolveProfileImage(teacher.profileImageUrl);
  const fullName = `${teacher.firstName} ${teacher.lastName}`.trim();

  return (
    <article className="group flex h-full flex-col items-center rounded-3xl border border-border-default bg-surface-raised p-5 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-elf/40 hover:shadow-xl sm:p-6">
      <div className="relative mb-5 flex size-36 items-center justify-center rounded-full bg-surface-subtle p-1 ring-4 ring-elf/10 transition duration-300 group-hover:ring-elf/25 sm:size-40">
        <Image
          src={imageUrl}
          alt={`تصویر ${fullName}`}
          width={160}
          height={160}
          unoptimized={imageUrl.startsWith("http")}
          className="size-full rounded-full object-cover"
        />
        <span className="absolute -bottom-1 -left-1 size-5 rounded-full border-4 border-surface-raised bg-elf" aria-hidden="true" />
      </div>
      <h3 className="text-base font-DanaDemiBold leading-7 text-content-primary sm:text-lg">{fullName}</h3>
      {teacher.experienceYears !== null && (
        <p className="mt-2 rounded-full bg-surface-subtle px-3 py-1 text-xs text-content-secondary">
          {teacher.experienceYears} سال تجربه آموزشی
        </p>
      )}
      {teacher.biography && (
        <p className="mt-4 line-clamp-3 text-sm leading-7 text-content-muted">{teacher.biography}</p>
      )}
      <Link
        href={`/teachers/${teacher.id}`}
        className="mt-auto inline-flex items-center gap-2 rounded-full bg-elf px-5 py-2.5 text-sm font-DanaMedium text-white transition hover:bg-elf/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-elf/20"
      >
        مشاهده رزومه
        <span aria-hidden="true">←</span>
      </Link>
    </article>
  );
}

export default function TeacherGrid({ teachers }: { teachers: PublicTeacher[] }) {
  const activeTeachers = teachers.filter((teacher) => teacher.status === 1);
  if (!activeTeachers.length) {
    return <p className="col-span-full rounded-2xl border border-border-default bg-surface-raised/70 px-4 py-10 text-center text-content-muted">در حال حاضر مدرسی برای نمایش وجود ندارد.</p>;
  }

  return (
    <div className="grid w-full grid-cols-1 gap-4 px-2 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {activeTeachers.slice(0, 4).map((teacher) => <TeacherCard key={teacher.id} teacher={teacher} />)}
    </div>
  );
}
