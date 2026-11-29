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
    <div dir="rtl" className={`w-full space-y-2 ${className}`}>
      {label && <span className="block text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</span>}
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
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
            inputClass="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            containerClassName="w-full"
          />
        </div>
        <input
          aria-label="ساعت"
          type="time"
          value={selectedTime}
          disabled={disabled || !selectedDate}
          onChange={(event) => handleTimeChange(event.target.value)}
          className="h-12 w-32 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 outline-none focus:border-blue-500 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          dir="ltr"
        />
        {selectedDate && !disabled && (
          <button type="button" onClick={clear} className="shrink-0 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
            پاک کردن
          </button>
        )}
      </div>
      {required && !selectedDate && <p className="text-xs text-amber-600">انتخاب تاریخ الزامی است.</p>}
    </div>
  );
}
