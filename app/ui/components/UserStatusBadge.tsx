import { AdminStatusBadge } from "@/app/ui/components/AdminUI";

interface UserStatusBadgeProps {
  status: number;
}

export default function UserStatusBadge({ status }: UserStatusBadgeProps) {
  return (
    <AdminStatusBadge
      status={status}
      labels={{ 2: "معلق", 3: "غیرفعال" }}
    />
  );
}
