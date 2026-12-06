const statusLabels: Record<number, string> = {
  1: "در انتظار پیگیری",
  2: "در حال پیگیری",
  3: "پاسخ داده‌شده",
  4: "بسته‌شده",
};

export const getStatusDisplayText = (status: number) =>
  statusLabels[status] ?? "نامشخص";
