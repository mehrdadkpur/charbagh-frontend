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
      <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-[17rem_minmax(0,1fr)] lg:gap-7">
          <ProfileSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
