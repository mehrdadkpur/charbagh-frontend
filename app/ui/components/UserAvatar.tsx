"use client";

import { AdminProfileAvatar } from "@/app/ui/components/AdminUI";

interface UserAvatarProps {
  firstName?: string | null;
  lastName?: string | null;
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg";
}

export default function UserAvatar({
  firstName,
  lastName,
  imageUrl,
  size = "md",
}: UserAvatarProps) {
  return (
    <AdminProfileAvatar
      firstName={firstName}
      lastName={lastName}
      imageUrl={imageUrl}
      size={size === "lg" ? "avatarLg" : size}
      shape="circle"
    />
  );
}
