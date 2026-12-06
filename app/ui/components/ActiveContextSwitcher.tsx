"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, ChevronDown, LoaderCircle, ShieldCheck } from "lucide-react";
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
  const [open, setOpen] = useState(false);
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
          setOpen(true);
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
      setOpen(false);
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
          }),
        },
      );

      localStorage.setItem("accessToken", result.accessToken);
      localStorage.setItem("currentBranchId", result.branchId);
      localStorage.setItem("activeRoleId", result.activeRoleId);
      localStorage.setItem("preferredBranchId", result.branchId);
      localStorage.setItem("preferredUserBranchRoleId", result.activeRoleId);
      localStorage.setItem("activeContextChosen", "1");

      window.dispatchEvent(new Event("currentBranchChanged"));
      window.dispatchEvent(new Event("activeRoleChanged"));
      toast.success("نقش و شعبه فعال با موفقیت تغییر کرد.");
      window.location.reload();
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
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="تغییر نقش و شعبه فعال"
        className="flex min-h-11 max-w-[13rem] items-center gap-2 rounded-xl border border-elf/15 bg-elf/5 px-2.5 text-elf transition hover:bg-elf/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-elf/40 dark:border-elf/25 dark:bg-elf/10"
      >
        <ShieldCheck size={17} className="shrink-0" />
        <span className="min-w-0 text-right">
          <span className="block truncate text-xs font-bold">
            {activeContext?.roleName ?? "انتخاب نقش"}
          </span>
          <span className="block truncate text-[10px] opacity-75">
            {activeContext?.branchName ?? "شعبه"}
          </span>
        </span>
        {switchingId ? (
          <LoaderCircle size={15} className="shrink-0 animate-spin" />
        ) : contexts.length > 1 ? (
          <ChevronDown
            size={14}
            className={open ? "shrink-0 rotate-180 transition-transform" : "shrink-0 transition-transform"}
          />
        ) : null}
      </button>

      {open && contexts.length > 1 && (
        <>
          <button
            type="button"
            aria-label="بستن فهرست نقش‌ها"
            className="fixed inset-0 z-[60] cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="listbox"
            aria-label="نقش‌ها و شعبه‌های قابل انتخاب"
            className="absolute left-0 top-full z-[70] mt-2 max-h-[min(70vh,24rem)] w-72 overflow-y-auto rounded-2xl border border-border-default bg-surface-raised p-2 shadow-xl dark:bg-surface-page"
          >
            <p className="px-3 py-2 text-xs font-semibold text-content-muted">
              نقش و شعبه فعال
            </p>
            {contexts.map((context) => {
              const selected =
                context.userBranchRoleId === activeRoleId &&
                context.branchId === activeBranchId;

              return (
                <button
                  key={context.userBranchRoleId}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={Boolean(switchingId)}
                  onClick={() => void handleSelect(context)}
                  className={
                    selected
                      ? "flex min-h-14 w-full items-center gap-3 rounded-xl bg-elf/10 px-3 py-2 text-right text-elf"
                      : "flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2 text-right text-content-primary transition hover:bg-surface-subtle dark:hover:bg-surface-muted"
                  }
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle dark:bg-surface-muted">
                    {switchingId === context.userBranchRoleId ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <ArrowLeftRight size={16} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">
                      {context.roleName}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-content-muted">
                      {context.branchName}
                      {context.isDefaultBranch ? " · شعبه پیش‌فرض" : ""}
                    </span>
                  </span>
                  {selected && <ShieldCheck size={17} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
