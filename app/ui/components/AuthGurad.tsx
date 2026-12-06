"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";

export default function AuthGuard() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    apiFetch("/api/Profile/me").catch((error) => {
      if (!active) return;
      router.replace("/login");
      toast.error(
        error instanceof Error && error.message
          ? "نشست شما معتبر نیست؛ لطفاً دوباره وارد شوید."
          : "برای ادامه ابتدا وارد حساب خود شوید."
      );
    });

    return () => {
      active = false;
    };
  }, [router]);

  return null;
}
