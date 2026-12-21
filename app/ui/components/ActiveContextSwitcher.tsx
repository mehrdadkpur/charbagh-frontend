"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Check, LoaderCircle, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/apiFetch";

interface ActiveContext {
  branchId: string;
  branchName: string;
  userBranchRoleId: string;
  roleId: string;
  roleName: string;
  isDefaultBranch: boolean;
}

interface SwitchContextResponse {
  accessToken: string;
  branchId: string;
  activeRoleId: string;
}

function readCollection(value: unknown): ActiveContext[] {
  if (Array.isArray(value)) return value as ActiveContext[];
  if (value && typeof value === "object" && "$values" in value) {
    const values = (value as { $values?: unknown }).$values;
    return Array.isArray(values) ? (values as ActiveContext[]) : [];
  }
  return [];
}

export default function ActiveContextSwitcher() {
  const [contexts, setContexts] = useState<ActiveContext[]>([]);
  const [loading, setLoading] = useState(true);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [activeRoleId, setActiveRoleId] = useState("");
  const [activeBranchId, setActiveBranchId] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadContexts() {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiFetch<unknown>("/api/auth/contexts", {
          includeBranch: false,
        });
        if (cancelled) return;

        const available = readCollection(response);
        setLoadError(null);
        setContexts(available);

        const savedRoleId = localStorage.getItem("activeRoleId") ?? "";
        const savedBranchId = localStorage.getItem("currentBranchId") ?? "";
        const current = available.find(
          (item) =>
            item.userBranchRoleId === savedRoleId &&
            item.branchId === savedBranchId,
        );

        if (current) {
          setActiveRoleId(current.userBranchRoleId);
          setActiveBranchId(current.branchId);
        } else if (available.length > 0) {
          setActiveRoleId(available[0].userBranchRoleId);
          setActiveBranchId(available[0].branchId);
        }

        const preferredRoleId = localStorage.getItem("preferredUserBranchRoleId");
        const preferredBranchId = localStorage.getItem("preferredBranchId");
        const hasSavedPreference = Boolean(preferredRoleId || preferredBranchId);
        const preferenceIsAvailable = available.some(
          (item) =>
            item.userBranchRoleId === preferredRoleId &&
            item.branchId === preferredBranchId,
        );

        if (hasSavedPreference && !preferenceIsAvailable) {
          localStorage.removeItem("preferredUserBranchRoleId");
          localStorage.removeItem("preferredBranchId");
          localStorage.removeItem("activeContextChosen");
        }

        if (
          available.length > 1 &&
          (!localStorage.getItem("activeContextChosen") ||
            (hasSavedPreference && !preferenceIsAvailable))
        ) {
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "دریافت نقش‌ها و شعبه‌های مجاز ناموفق بود.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadContexts();
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const activeContext = useMemo(
    () =>
      contexts.find(
        (item) =>
          item.userBranchRoleId === activeRoleId &&
          item.branchId === activeBranchId,
      ) ?? null,
    [contexts, activeRoleId, activeBranchId],
  );

  async function handleSelect(context: ActiveContext) {
    if (
      switchingId ||
      (context.userBranchRoleId === activeRoleId &&
        context.branchId === activeBranchId)
    ) {
      localStorage.setItem("preferredBranchId", context.branchId);
      localStorage.setItem("preferredUserBranchRoleId", context.userBranchRoleId);
      localStorage.setItem("activeContextChosen", "1");
      return;
    }

    setSwitchingId(context.userBranchRoleId);

    try {
      const result = await apiFetch<SwitchContextResponse>(
        "/api/auth/active-context",
        {
          method: "POST",
          includeBranch: false,
          body: JSON.stringify({
            branchId: context.branchId,
            userBranchRoleId: context.userBranchRoleId,
            refreshToken: localStorage.getItem("refreshToken"),
          }),
        },
      );

      localStorage.setItem("accessToken", result.accessToken);
      localStorage.setItem("currentBranchId", result.branchId);
      localStorage.setItem("activeRoleId", result.activeRoleId);
      localStorage.setItem("preferredBranchId", result.branchId);
      localStorage.setItem("preferredUserBranchRoleId", result.activeRoleId);
      localStorage.setItem("activeContextChosen", "1");

      toast.success("نقش و شعبه فعال با موفقیت تغییر کرد.");
      const destination = context.roleName === "Teacher"
        ? "/teacher"
        : context.roleName === "Student" || context.roleName === "Parent"
          ? "/profile"
          : "/dashboard";
      window.location.assign(destination);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "تغییر نقش فعال انجام نشد.",
      );
    } finally {
      setSwitchingId(null);
    }
  }

  if (loading) return null;

  if (loadError) {
    return (
      <div className="flex max-w-56 items-center gap-2 text-xs text-status-danger" role="alert">
        <span className="min-w-0 flex-1 truncate">{loadError}</span>
        <button
          type="button"
          onClick={() => setLoadAttempt((attempt) => attempt + 1)}
          className="shrink-0 rounded-lg border border-border-default px-2 py-1 font-semibold text-content-primary hover:bg-surface-subtle"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  if (contexts.length === 0) return null;

  return (
    <section
      aria-labelledby="active-context-heading"
      className="border-b border-border-default px-3 py-3 dark:border-border-default"
    >
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <h3 id="active-context-heading" className="text-xs font-bold text-content-secondary">
          نقش و شعبه قابل انتخاب
        </h3>
        {switchingId && <LoaderCircle size={15} className="animate-spin text-elf" aria-label="در حال تغییر نقش" />}
      </div>
      <div className="max-h-56 space-y-1 overflow-y-auto overscroll-contain sm:max-h-64">
        {contexts.map((context) => {
          const selected =
            context.userBranchRoleId === activeRoleId &&
            context.branchId === activeBranchId;
          return (
            <button
              key={context.userBranchRoleId}
              type="button"
              role="menuitemradio"
              aria-checked={selected}
              disabled={Boolean(switchingId)}
              onClick={() => void handleSelect(context)}
              className={
                selected
                  ? "flex min-h-14 w-full items-center gap-3 rounded-xl bg-elf/10 px-3 py-2.5 text-right text-elf ring-1 ring-inset ring-elf/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/50 disabled:opacity-60"
                  : "flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-content-primary transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/40 dark:hover:bg-surface-muted disabled:opacity-60"
              }
            >
              <span className={selected
                ? "flex size-9 shrink-0 items-center justify-center rounded-xl bg-elf/10 text-elf"
                : "flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-content-secondary dark:bg-surface-muted"
              }>
                {switchingId === context.userBranchRoleId
                  ? <LoaderCircle size={17} className="animate-spin" />
                  : <ArrowLeftRight size={17} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{context.roleName}</span>
                <span className="mt-1 block truncate text-xs text-content-muted">
                  {context.branchName}{context.isDefaultBranch ? " · شعبه پیش‌فرض" : ""}
                </span>
              </span>
              {selected
                ? <Check size={18} className="shrink-0 text-elf" />
                : <ShieldCheck size={17} className="shrink-0 text-content-muted" />}
            </button>
          );
        })}
        {contexts.some(context => context.roleName === "Teacher") && (
          <Link href="/teacher" role="menuitem" className="mt-2 flex min-h-10 items-center justify-center rounded-xl border border-elf/20 bg-elf/5 px-3 text-xs font-bold text-elf hover:bg-elf/10">
            ورود به پنل مدرس
          </Link>
        )}
        {contexts.some(context => !["Teacher", "Student", "Parent"].includes(context.roleName)) && (
          <Link href="/dashboard" role="menuitem" className="mt-2 flex min-h-10 items-center justify-center rounded-xl border border-border-default px-3 text-xs font-semibold text-content-secondary hover:bg-surface-subtle">
            ورود به پنل مدیریت
          </Link>
        )}
      </div>
    </section>
  );
}
