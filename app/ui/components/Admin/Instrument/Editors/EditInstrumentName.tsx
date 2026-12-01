'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { API_BASE_URL } from '@/lib/config'

interface Props {
  instrumentId: string
  initialValue: string
  onClose: () => void
  onUpdated: (newName: string) => void
}

export default function EditInstrumentName({
  instrumentId,
  initialValue,
  onClose,
  onUpdated,
}: Props) {
  const [value, setValue] = useState(initialValue)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!value.trim()) {
      toast.error('نام ساز نمی‌تواند خالی باشد')
      return
    }

    try {
      setLoading(true)
      const formData = new FormData()
      formData.append('Instrument_name', value)

      const res = await fetch(
        `${API_BASE_URL}/api/Admin/change-instrument-name/${instrumentId}`,
        {
          method: 'PUT',
          body: formData,
        }
      )

      if (!res.ok) {
        const err = await res.text()
        throw new Error(err)
      }

      onUpdated(value)
      toast.success('نام ساز بروزرسانی شد')
      onClose()
    } catch {
      toast.error('خطا در بروزرسانی نام ساز')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full rounded-lg border border-border-default bg-surface-subtle p-3 text-content-primary placeholder:text-content-muted focus:outline-none focus:ring-2 focus:ring-elf"
        placeholder="نام ساز"
      />

      <div className="flex justify-end gap-3">
        <button
          disabled={loading}
          onClick={submit}
          className="px-4 py-2 bg-elf text-white rounded-lg"
        >
          {loading ? 'در حال ذخیره...' : 'ذخیره'}
        </button>
      </div>
    </div>
  )
}
