"use client"

import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'

interface DeleteModalProps {
  onDelete: () => Promise<void> 
}

const DeleteModal = ({ onDelete }: DeleteModalProps) => {
  const MySwal = withReactContent(Swal)

  const showConfirmation = () => {
    MySwal.fire({
      title: 'آیا مطمئنی؟',
      text: 'مطمئن هستی می‌خوای این مورد حذف بشه؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'بله، حذف کن',
      cancelButtonText: 'نه، لغو کن',
      buttonsStyling: false,
      customClass: {
        popup: 'rounded-2xl border border-border-default bg-surface-raised text-content-primary',
        title: 'text-content-primary',
        htmlContainer: 'text-content-secondary',
        confirmButton: 'rounded-xl bg-status-danger px-4 py-2.5 font-semibold text-white hover:brightness-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-status-danger/20',
        cancelButton: 'rounded-xl bg-surface-muted px-4 py-2.5 font-semibold text-content-primary hover:bg-surface-subtle',
      },
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await onDelete()
          MySwal.fire({
            title: 'حذف شد!',
            text: 'آیتم با موفقیت حذف شد.',
            icon: 'success',
            confirmButtonText: 'باشه',
          })
        } catch (error) {
          MySwal.fire({
            title: 'خطا!',
            text: 'مشکلی در حذف آیتم به وجود آمد. لطفاً دوباره تلاش کن.',
            icon: 'error',
            confirmButtonText: 'باشه',
          })
        }
      }
    })
  }

  return (
    <button
      onClick={showConfirmation}
      className="font-DanaDemiBold text-status-danger transition-colors hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-danger/30"
    >
      حذف
    </button>
  )
}

export default DeleteModal
