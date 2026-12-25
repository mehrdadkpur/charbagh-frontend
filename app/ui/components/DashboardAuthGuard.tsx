"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchCurrentUser } from "@/lib/requests";
import { ApiError } from "@/helper/ApiError";
import { API_BASE_URL } from "@/lib/config";

interface Props {
  children: React.ReactNode;
}

interface ActiveContext {
  userBranchRoleId: string;
  branchId: string;
  roleName: string;
}

function readContexts(value: unknown): ActiveContext[] {
  if (Array.isArray(value)) return value as ActiveContext[];
  if (value && typeof value === "object" && "$values" in value) {
    const values = (value as { $values?: unknown }).$values;
    return Array.isArray(values) ? values as ActiveContext[] : [];
  }
  return [];
}

const PERSONAL_ROLES = new Set(["Student", "Parent"]);
const TEACHER_ROLE = "Teacher";

export default function DashboardAuthGuard({ children }: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function checkAuthentication() {
      setLoading(true);
      setError(null);

      try {
        const user = await fetchCurrentUser();
        if (cancelled) return;

        const token = localStorage.getItem("accessToken") ?? localStorage.getItem("token");
        if (token) {
          const contextsResponse = await fetch(
            `${API_BASE_URL}/api/auth/contexts`,
            {
              headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
              cache: "no-store",
            },
          );

          if (contextsResponse.ok) {
            const contexts = readContexts(await contextsResponse.json());

            // A user account may be valid even before it receives a branch role.
            // Keep the user in the personal workspace instead of treating this as
            // an authentication failure or leaving them in the staff dashboard.
            if (contexts.length === 0) {
              localStorage.setItem("user", JSON.stringify(user));
              router.replace("/profile");
              return;
            }

            const activeRoleId = localStorage.getItem("activeRoleId");
            const activeContext = contexts.find(
              context => context.userBranchRoleId === activeRoleId,
            );

            // Dashboard navigation is an explicit request to enter the staff workspace.
            // If the current context is personal but this account also has a staff role,
            // switch the server-issued token context instead of redirecting to /profile.
            const staffContext = contexts.find(
              context => !PERSONAL_ROLES.has(context.roleName) && context.roleName !== TEACHER_ROLE,
            );
            const teacherContext = contexts.find(context => context.roleName === TEACHER_ROLE);

            if (activeContext && PERSONAL_ROLES.has(activeContext.roleName)) {
              if (!staffContext) {
                localStorage.setItem("user", JSON.stringify(user));
                router.replace(teacherContext ? "/teacher" : "/profile");
                return;
              }

              const switchResponse = await fetch(
                `${API_BASE_URL}/api/auth/active-context`,
                {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({
                    branchId: staffContext.branchId,
                    userBranchRoleId: staffContext.userBranchRoleId,
                    refreshToken: localStorage.getItem("refreshToken"),
                  }),
                  cache: "no-store",
                },
              );

              if (!switchResponse.ok) {
                throw new Error("تغییر نقش حساب برای ورود به داشبورد انجام نشد. لطفاً از منوی حساب، نقش موردنظر را انتخاب و دوباره تلاش کنید.");
              }

              const switched = await switchResponse.json() as {
                accessToken?: string;
                branchId?: string;
                activeRoleId?: string;
              };

              if (!switched.accessToken || !switched.branchId || !switched.activeRoleId) {
                throw new Error("پاسخ تغییر نقش از سرور معتبر نیست.");
              }

              localStorage.setItem("accessToken", switched.accessToken);
              localStorage.setItem("currentBranchId", switched.branchId);
              localStorage.setItem("activeRoleId", switched.activeRoleId);
              localStorage.setItem("preferredBranchId", switched.branchId);
              localStorage.setItem("preferredUserBranchRoleId", switched.activeRoleId);
              localStorage.setItem("activeContextChosen", "1");
              localStorage.setItem("user", JSON.stringify(user));

              // Reload so all dashboard requests use the newly issued role token.
              window.location.reload();
              return;
            }

            if (activeContext && activeContext.roleName === TEACHER_ROLE) {
              if (!staffContext) {
                localStorage.setItem("user", JSON.stringify(user));
                router.replace("/teacher");
                return;
              }

              const switchResponse = await fetch(
                `${API_BASE_URL}/api/auth/active-context`,
                {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({
                    branchId: staffContext.branchId,
                    userBranchRoleId: staffContext.userBranchRoleId,
                    refreshToken: localStorage.getItem("refreshToken"),
                  }),
                  cache: "no-store",
                },
              );

              if (!switchResponse.ok) {
                throw new Error("تغییر نقش حساب برای ورود به داشبورد مدیریت انجام نشد.");
              }

              const switched = await switchResponse.json() as {
                accessToken?: string;
                branchId?: string;
                activeRoleId?: string;
              };

              if (!switched.accessToken || !switched.branchId || !switched.activeRoleId) {
                throw new Error("پاسخ تغییر نقش از سرور معتبر نیست.");
              }

              localStorage.setItem("accessToken", switched.accessToken);
              localStorage.setItem("currentBranchId", switched.branchId);
              localStorage.setItem("activeRoleId", switched.activeRoleId);
              localStorage.setItem("preferredBranchId", switched.branchId);
              localStorage.setItem("preferredUserBranchRoleId", switched.activeRoleId);
              localStorage.setItem("activeContextChosen", "1");
              localStorage.setItem("user", JSON.stringify(user));
              window.location.reload();
              return;
            }

            // A missing/stale activeRoleId must not cause us to assume contexts[0]
            // is the active role. If a staff context exists, activate it explicitly.
            if (!activeContext && staffContext) {
              const switchResponse = await fetch(
                `${API_BASE_URL}/api/auth/active-context`,
                {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({
                    branchId: staffContext.branchId,
                    userBranchRoleId: staffContext.userBranchRoleId,
                    refreshToken: localStorage.getItem("refreshToken"),
                  }),
                  cache: "no-store",
                },
              );

              if (!switchResponse.ok) {
                throw new Error("فعال‌سازی نقش مجاز برای داشبورد ناموفق بود. لطفاً دوباره وارد شوید.");
              }

              const switched = await switchResponse.json() as {
                accessToken?: string;
                branchId?: string;
                activeRoleId?: string;
              };

              if (!switched.accessToken || !switched.branchId || !switched.activeRoleId) {
                throw new Error("پاسخ تغییر نقش از سرور معتبر نیست.");
              }

              localStorage.setItem("accessToken", switched.accessToken);
              localStorage.setItem("currentBranchId", switched.branchId);
              localStorage.setItem("activeRoleId", switched.activeRoleId);
              localStorage.setItem("preferredBranchId", switched.branchId);
              localStorage.setItem("preferredUserBranchRoleId", switched.activeRoleId);
              localStorage.setItem("activeContextChosen", "1");
              localStorage.setItem("user", JSON.stringify(user));
              window.location.reload();
              return;
            }

            if (!activeContext && contexts.length > 0 && !staffContext) {
              localStorage.setItem("user", JSON.stringify(user));
              router.replace(teacherContext ? "/teacher" : "/profile");
              return;
            }
          }
        }

        localStorage.setItem("user", JSON.stringify(user));
        setLoading(false);
      } catch (err) {
        if (cancelled) return;

        if (err instanceof ApiError && err.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        if (err instanceof ApiError && err.status === 403) {
          setError("شما اجازه دسترسی به این بخش را ندارید.");
        } else {
          setError(err instanceof Error && err.message
            ? err.message
            : "بررسی وضعیت ورود ناموفق بود.");
        }

        setLoading(false);
      }
    }

    void checkAuthentication();

    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  if (loading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900"
      >
        <p className="text-gray-600 dark:text-gray-300">
          در حال بررسی وضعیت ورود...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 dark:bg-gray-900"
      >
        <p className="max-w-xl px-5 text-center text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={() => setAttempt(value => value + 1)}
          className="rounded-lg bg-emerald-600 px-5 py-2 text-white hover:bg-emerald-700"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return <>{children}</>;
}