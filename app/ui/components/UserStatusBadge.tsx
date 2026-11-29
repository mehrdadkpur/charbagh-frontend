import { AdminStatusBadge } from "@/app/ui/components/AdminUI";

interface UserStatusBadgeProps {
  status: number;
}

export default function UserStatusBadge({ status }: UserStatusBadgeProps) {
  return (
    <AdminStatusBadge
      status={status}
      labels={{ 2: "معلق", 3: "غیرفعال" }}
      statusClassNames={{ 3: "bg-gray-100 text-gray-600 ring-gray-500/20 dark:bg-gray-700/50 dark:text-gray-300 dark:ring-gray-500/30" }}
    />
  );
}
