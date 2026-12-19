import type { Metadata } from "next";
import Navigation from "@/app/ui/main-page/Navigation";
import ProfileSidebar from "./ProfileSidebar";

export const metadata: Metadata = {
  title: "پنل شخصی | آموزشگاه موسیقی چهارباغ",
  description: "مدیریت اطلاعات حساب، امور مالی و مسیر آموزشی در چهارباغ",
};

export default function ProfileLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div dir="rtl" className="min-h-screen bg-surface-subtle text-content-primary dark:bg-surface-page">
      <div className="w-full bg-elf dark:bg-greenDark shadow-sm">
        <Navigation />
      </div>
      <div className="w-full px-3 py-5 sm:px-5 lg:px-6 lg:py-7">
        <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
          <ProfileSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
