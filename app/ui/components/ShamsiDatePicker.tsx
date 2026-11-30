"use client";

import { useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

interface ShamsiProps {
  onChange?: (date: string) => void;
  initialDate?: Date | string | null;
  minDate?: Date | string | null;
  maxDate?: Date | string | null;
  disabled?: boolean;
}

function parseInitialDate(value?: Date | string | null): DateObject | null {
  if (!value) return null;

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else {
    // تاریخ‌های date-only را به‌صورت local می‌خوانیم تا اختلاف timezone
    // باعث جابه‌جایی روز نشود.
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      date = new Date(year, month - 1, day);

      // تاریخ نامعتبر مانند 2026-02-31 نباید وارد انتخاب‌گر شود.
      if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
      ) {
        return null;
      }
    } else {
      date = new Date(value);
    }
  }

  if (Number.isNaN(date.getTime())) return null;

  return new DateObject({
    date,
    calendar: persian,
    locale: persian_fa,
  });
}

function toGregorianDateString(value: DateObject): string {
  const date = value.toDate();

  // فقط بخش تاریخ را برمی‌گردانیم؛ قرارداد فعلی فرم‌ها YYYY-MM-DD است.
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export default function ShamsiDatePicker({
  onChange,
  initialDate,
  minDate,
  maxDate,
  disabled = false,
}: ShamsiProps) {
  const [selectedDate, setSelectedDate] = useState<DateObject | null>(() =>
    parseInitialDate(initialDate)
  );

  // مقدار اولیه را هنگام تغییر داده‌ی فرم همگام می‌کنیم.
  useEffect(() => {
    setSelectedDate(parseInitialDate(initialDate));
  }, [initialDate]);

  const handleDateChange = (value: DateObject | DateObject[] | null) => {
    // این کامپوننت در حالت انتخاب تک‌تاریخ استفاده می‌شود.
    if (!value || Array.isArray(value)) {
      setSelectedDate(null);
      onChange?.("");
      return;
    }

    setSelectedDate(value);
    onChange?.(toGregorianDateString(value));
  };

  const clearDate = () => {
    setSelectedDate(null);
    onChange?.("");
  };

  return (
    <div dir="rtl" className="flex w-full min-w-0 items-center gap-2">
      <div className="min-w-0 flex-1">
        <DatePicker
          value={selectedDate}
          minDate={minDate ? parseInitialDate(minDate) ?? undefined : undefined}
          maxDate={maxDate ? parseInitialDate(maxDate) ?? undefined : undefined}
          onChange={handleDateChange}
          calendar={persian}
          locale={persian_fa}
          calendarPosition="bottom-right"
          format="YYYY/MM/DD"
          placeholder="انتخاب تاریخ"
          editable={false}
          disabled={disabled}
          inputClass="h-12 w-full rounded-xl border border-border-default bg-surface-muted px-3 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:ring-4 focus:ring-elf/15 disabled:cursor-not-allowed disabled:opacity-60"
          containerClassName="w-full"
        />
      </div>
      {selectedDate && !disabled && (
        <button
          type="button"
          onClick={clearDate}
          className="min-h-11 shrink-0 rounded-xl border border-border-default bg-surface-raised px-3 py-2 text-xs text-content-secondary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf"
        >
          پاک کردن
        </button>
      )}
    </div>
  );
}
