"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { fetchCurrentUser } from "@/lib/requests";
import { ApiError as RequestApiError } from "@/helper/ApiError";
import { ApiError, apiFetch } from "@/lib/apiFetch";

type ActiveContext = {
  userBranchRoleId: string;
  branchId: string;
  roleName: string;
};

type SwitchContextResponse = {
  accessToken: string;
  branchId: string;
  activeRoleId: string;
};

function readContexts(value: unknown): ActiveContext[] {
  if (Array.isArray(value)) return value as ActiveContext[];
  if (value && typeof value === "object" && "$values" in value) {
    const values = (value as { $values?: unknown }).$values;
    return Array.isArray(values) ? values as ActiveContext[] : [];
  }
  return [];
}

const PERSONAL_ROLES = new Set(["Student", "Parent"]);

function clearAuthentication() {
  localStorage.removeItem("token");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
  localStorage.removeItem("currentBranchId");
  localStorage.removeItem("activeRoleId");
}

export default function TeacherAuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function authorizeTeacherPortal() {
      setLoading(true);
      setError("");

      try {
        const user = await fetchCurrentUser();
        if (cancelled) return;

        const token = localStorage.getItem("accessToken") ?? localStorage.getItem("token");
        if (!token) {
          router.replace("/login");
          return;
        }

        const contexts = readContexts(await apiFetch<unknown>("/api/auth/contexts", { includeBranch: false }));
        if (cancelled) return;

        const teacherContexts = contexts.filter(context => context.roleName === "Teacher");
        if (teacherContexts.length === 0) {
          localStorage.setItem("user", JSON.stringify(user));
          if (contexts.some(context => !PERSONAL_ROLES.has(context.roleName) && context.roleName !== "Teacher")) router.replace("/dashboard");
          else if (contexts.some(context => PERSONAL_ROLES.has(context.roleName))) router.replace("/profile");
          else router.replace("/login");
          return;
        }

        const savedRoleId = localStorage.getItem("activeRoleId");
        const savedBranchId = localStorage.getItem("currentBranchId");
        const activeTeacherContext = teacherContexts.find(context =>
          context.userBranchRoleId === savedRoleId && context.branchId === savedBranchId,
        );

        if (activeTeacherContext) {
          try {
            await apiFetch("/api/Teachers/mine");
          } catch (cause) {
            if (cause instanceof ApiError && (cause.status === 403 || cause.status === 404)) {
              localStorage.setItem("user", JSON.stringify(user));
              const hasStaffContext = contexts.some(context =>
                !PERSONAL_ROLES.has(context.roleName) && context.roleName !== "Teacher",
              );
              router.replace(hasStaffContext ? "/dashboard" : "/profile");
              return;
            }
            throw cause;
          }
          localStorage.setItem("user", JSON.stringify(user));
          setLoading(false);
          return;
        }

        const preferredRoleId = localStorage.getItem("preferredUserBranchRoleId");
        const preferredBranchId = localStorage.getItem("preferredBranchId");
        const target = teacherContexts.find(context =>
          context.userBranchRoleId === preferredRoleId && context.branchId === preferredBranchId,
        ) ?? teacherContexts.find(context => context.branchId === savedBranchId) ?? teacherContexts[0];

        const switched = await apiFetch<SwitchContextResponse>("/api/auth/active-context", {
          method: "POST",
          includeBranch: false,
          body: JSON.stringify({
            branchId: target.branchId,
            userBranchRoleId: target.userBranchRoleId,
            refreshToken: localStorage.getItem("refreshToken"),
          }),
        });

        if (cancelled) return;
        if (!switched.accessToken || !switched.branchId || !switched.activeRoleId) {
          throw new Error("پاسخ تغییر نقش مدرس از سرور معتبر نیست.");
        }

        localStorage.setItem("accessToken", switched.accessToken);
        localStorage.setItem("currentBranchId", switched.branchId);
        localStorage.setItem("activeRoleId", switched.activeRoleId);
        localStorage.setItem("preferredBranchId", switched.branchId);
        localStorage.setItem("preferredUserBranchRoleId", switched.activeRoleId);
        localStorage.setItem("activeContextChosen", "1");
        localStorage.setItem("user", JSON.stringify(user));
        window.location.replace("/teacher");
      } catch (cause) {
        if (cancelled) return;
        if ((cause instanceof ApiError || cause instanceof RequestApiError) && cause.status === 401) {
          clearAuthentication();
          router.replace("/login");
          return;
        }
        setError(cause instanceof Error ? cause.message : "بررسی دسترسی پنل مدرس ناموفق بود.");
        setLoading(false);
      }
    }

    void authorizeTeacherPortal();
    return () => { cancelled = true; };
  }, [router]);

  if (loading) {
    return <div dir="rtl" className="flex min-h-screen items-center justify-center bg-surface-subtle text-sm text-content-muted">در حال بررسی دسترسی مدرس...</div>;
  }

  if (error) {
    return <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-subtle px-5 text-center">
      <p role="alert" className="max-w-xl text-sm text-status-danger">{error}</p>
      <button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-elf px-5 py-3 text-sm font-bold text-white">تلاش دوباره</button>
    </div>;
  }

  return <>{children}</>;
}
