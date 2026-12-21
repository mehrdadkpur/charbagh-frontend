import type { Metadata } from "next";
import type { ReactNode } from "react";
import TeacherAuthGuard from "@/app/ui/components/Teacher/TeacherAuthGuard";
import TeacherShell from "@/app/ui/components/Teacher/TeacherShell";

export const metadata: Metadata = {
  title: "پنل مدرس | آموزشگاه موسیقی چهارباغ",
  description: "مدیریت فعالیت‌های آموزشی مدرس در چهارباغ",
  robots: { index: false, follow: false },
};

export default function TeacherLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <TeacherAuthGuard><TeacherShell>{children}</TeacherShell></TeacherAuthGuard>;
}
