"use client";

import { useEffect, useMemo, useState } from "react";
import DatePicker from "react-multi-date-picker";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import { utcIsoToZonedDateTimeInput, zonedDateTimeToUtcIso } from "@/lib/dateTime";

interface ShamsiDateTimePickerProps {
  value?: string | null;
  onChange: (value: string | null) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  timeZone?: string;
  className?: string;
}

export default function ShamsiDateTimePicker({
  value,
  onChange,
  label,
  required = false,
  disabled = false,
  timeZone = "Asia/Tehran",
  className = "",
}: ShamsiDateTimePickerProps) {
  const parsed = useMemo(
    () => utcIsoToZonedDateTimeInput(value, timeZone),
    [value, timeZone]
  );
  const [selectedDate, setSelectedDate] = useState<DateObject | null>(() =>
    parsed ? new DateObject({ date: parsed.date, calendar: persian, locale: persian_fa }) : null
  );
  const [selectedTime, setSelectedTime] = useState(parsed?.time ?? "09:00");

  useEffect(() => {
    setSelectedDate(
      parsed ? new DateObject({ date: parsed.date, calendar: persian, locale: persian_fa }) : null
    );
    setSelectedTime(parsed?.time ?? "09:00");
  }, [parsed]);

  const update = (date: DateObject | null, time: string) => {
    if (!date) {
      onChange(null);
      return;
    }
    const iso = zonedDateTimeToUtcIso(date.toDate(), time, timeZone);
    if (iso) onChange(iso);
  };

  const handleDateChange = (next: DateObject | DateObject[] | null) => {
    if (!next || Array.isArray(next)) {
      setSelectedDate(null);
      onChange(null);
      return;
    }
    setSelectedDate(next);
    update(next, selectedTime);
  };

  const handleTimeChange = (nextTime: string) => {
    setSelectedTime(nextTime);
    update(selectedDate, nextTime);
  };

  const clear = () => {
    setSelectedDate(null);
    setSelectedTime("09:00");
    onChange(null);
  };

  return (
    <div dir="rtl" className={`w-full min-w-0 space-y-2 ${className}`}>
      {label && (
        <span className="block text-sm font-semibold text-content-secondary">
          {label}{required && <span className="mr-1 text-status-danger" aria-hidden="true">*</span>}
        </span>
      )}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <DatePicker
            value={selectedDate}
            onChange={handleDateChange}
            calendar={persian}
            locale={persian_fa}
            calendarPosition="bottom-right"
            format="YYYY/MM/DD"
            placeholder="انتخاب تاریخ شمسی"
            editable={false}
            disabled={disabled}
            inputClass="h-12 w-full rounded-xl border border-border-default bg-surface-muted px-3 text-sm text-content-primary outline-none transition placeholder:text-content-muted focus:border-elf focus:ring-4 focus:ring-elf/15 disabled:cursor-not-allowed disabled:opacity-60"
            containerClassName="w-full"
          />
        </div>
        <input
          aria-label="ساعت"
          type="time"
          value={selectedTime}
          disabled={disabled || !selectedDate}
          onChange={(event) => handleTimeChange(event.target.value)}
          className="h-12 min-w-0 w-full rounded-xl border border-border-default bg-surface-muted px-3 text-sm text-content-primary outline-none transition focus:border-elf focus:ring-4 focus:ring-elf/15 disabled:cursor-not-allowed disabled:opacity-60 sm:w-32"
          dir="ltr"
        />
        {selectedDate && !disabled && (
          <button
            type="button"
            onClick={clear}
            className="min-h-11 shrink-0 rounded-xl border border-border-default bg-surface-raised px-3 py-2 text-xs text-content-secondary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf"
          >
            پاک کردن
          </button>
        )}
      </div>
      {required && !selectedDate && (
        <p className="text-xs text-status-warning" role="status">انتخاب تاریخ الزامی است.</p>
      )}
    </div>
  );
}
