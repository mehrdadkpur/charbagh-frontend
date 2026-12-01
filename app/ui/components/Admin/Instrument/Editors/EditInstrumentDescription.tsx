'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { API_BASE_URL } from '@/lib/config'

interface Props {
  instrumentId: string
  initialValue: string
  onClose: () => void
  onUpdated: (newDescription: string) => void
}

export default function EditInstrumentDescription({
  instrumentId,
  initialValue,
  onClose,
  onUpdated,
}: Props) {
  const [value, setValue] = useState(initialValue)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!value.trim()) {
      toast.error('توضیحات نمی‌تواند خالی باشد')
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()
      formData.append('Instrument_description', value)

      const res = await fetch(
        `${API_BASE_URL}/api/Admin/change-instrument-description/${instrumentId}`,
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
      toast.success('توضیحات ساز بروزرسانی شد')
      onClose()
    } catch {
      toast.error('خطا در بروزرسانی توضیحات')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={6}
        className="w-full rounded-lg border border-border-default bg-surface-subtle p-3 text-content-primary placeholder:text-content-muted focus:outline-none focus:ring-2 focus:ring-elf resize-none"
        placeholder="توضیحات ساز"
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
