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
        popup: 'rounded-2xl bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100',
        title: 'text-gray-900 dark:text-white',
        htmlContainer: 'text-gray-600 dark:text-gray-300',
        confirmButton: 'rounded-xl bg-status-danger px-4 py-2.5 font-semibold text-white hover:brightness-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-status-danger/20',
        cancelButton: 'rounded-xl bg-gray-100 px-4 py-2.5 font-semibold text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700',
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
