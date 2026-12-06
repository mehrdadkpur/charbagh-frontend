"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";
import { ApiError } from "@/helper/ApiError";

export default function AuthGuard() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    if (!localStorage.getItem("accessToken")) {
      router.replace("/login");
      toast.error("برای ادامه ابتدا وارد حساب خود شوید.");
      return () => { active = false; };
    }

    apiFetch("/api/Profile/me").catch((error) => {
      if (!active) return;

      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        toast.error("نشست شما منقضی شده است؛ لطفاً دوباره وارد شوید.");
        return;
      }

      toast.error(error instanceof Error ? error.message : "بررسی نشست کاربری ناموفق بود.");
    });

    return () => {
      active = false;
    };
  }, [router]);

  return null;
}
