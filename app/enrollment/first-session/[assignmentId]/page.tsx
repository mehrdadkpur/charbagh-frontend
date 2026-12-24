export default function FirstSessionBookingPage() {
  return <main dir="rtl" className="container mx-auto max-w-3xl space-y-5 px-4 py-12">
    <div className="rounded-3xl border border-border-default bg-surface-raised p-7 text-center sm:p-10">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-elf/10 text-elf">♫</div>
      <h1 className="mt-5 text-2xl font-extrabold">زمان‌بندی جلسه توسط مسئول آموزش</h1>
      <p className="mt-3 text-sm leading-8 text-content-secondary">انتخاب و رزرو زمان کلاس توسط هنرجو انجام نمی‌شود. پس از تأیید پرداخت جلسه اول، مسئول آموزش با توجه به برنامه مدرس و ظرفیت اتاق، زمان کلاس را تعیین می‌کند. برنامه قطعی از طریق اعلان و پنل شخصی شما اطلاع‌رسانی خواهد شد.</p>
      <a href="/profile" className="mt-6 inline-flex rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white">بازگشت به پنل شخصی</a>
    </div>
  </main>;
}
