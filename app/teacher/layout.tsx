import TeacherAuthGuard from "@/app/ui/components/Teacher/TeacherAuthGuard";
import TeacherShell from "@/app/ui/components/Teacher/TeacherShell";

export const metadata = {
  title: "پنل مدرس | آموزشگاه موسیقی چهارباغ",
  description: "مدیریت فعالیت‌های آموزشی مدرس در چهارباغ",
};

export default function TeacherLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <TeacherAuthGuard><TeacherShell>{children}</TeacherShell></TeacherAuthGuard>;
}
