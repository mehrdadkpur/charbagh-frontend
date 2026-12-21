import { API_BASE_URL } from "@/lib/config";

export interface ApiFetchOptions extends Omit<RequestInit, "headers"> {
  headers?: HeadersInit;
  auth?: boolean;
  includeBranch?: boolean;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return false;

    const baseUrl = API_BASE_URL.replace(/\/+$/, "");
    const branchId = localStorage.getItem("currentBranchId");
    const userBranchRoleId = localStorage.getItem("activeRoleId");

    try {
      const response = await fetch(`${baseUrl}/api/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          refreshToken,
          branchId,
          userBranchRoleId,
        }),
        cache: "no-store",
      });

      if (!response.ok) return false;

      const data = (await response.json()) as {
        accessToken?: string;
        refreshToken?: string;
      };

      if (!data.accessToken || !data.refreshToken) return false;

      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("application/json")) {
      const body: unknown = await response.json();

      if (typeof body === "string") return body;

      if (body && typeof body === "object") {
        const data = body as Record<string, unknown>;

        for (const key of ["message", "detail", "title", "error"]) {
          if (typeof data[key] === "string" && data[key]) {
            return data[key];
          }
        }
      }
    } else {
      const text = await response.text();
      if (text.trim()) return text;
    }
  } catch {
    // پاسخ خطا ممکن است خالی یا غیرقابل‌خواندن باشد.
  }

  return `درخواست ناموفق بود. کد خطا: ${response.status}`;
}

export async function apiFetch<T>(
  path: string,
  {
    headers: initialHeaders,
    auth = true,
    includeBranch = true,
    cache = "no-store",
    ...options
  }: ApiFetchOptions = {}
): Promise<T> {
  if (typeof window === "undefined") {
    throw new Error("apiFetch فقط در محیط مرورگر قابل استفاده است.");
  }

  const headers = new Headers(initialHeaders);

  headers.set("Accept", "application/json");

  if (auth) {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new ApiError(
        401,
        "توکن احراز هویت پیدا نشد. لطفاً دوباره وارد شوید."
      );
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  if (includeBranch) {
    const branchId = localStorage.getItem("currentBranchId");

    if (!branchId) {
      throw new ApiError(
        400,
        "شناسه شعبه فعال پیدا نشد."
      );
    }

    headers.set("X-Branch-Id", branchId);
  }

  if (
    options.body !== undefined &&
    options.body !== null &&
    !headers.has("Content-Type") &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  let response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...options,
    headers,
    cache,
  });

  if (response.status === 401 && auth) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      const retryHeaders = new Headers(headers);
      const refreshedAccessToken = localStorage.getItem("accessToken");

      if (refreshedAccessToken) {
        retryHeaders.set("Authorization", `Bearer ${refreshedAccessToken}`);
      }

      if (includeBranch) {
        const refreshedBranchId = localStorage.getItem("currentBranchId");
        if (refreshedBranchId) {
          retryHeaders.set("X-Branch-Id", refreshedBranchId);
        }
      }

      response = await fetch(`${baseUrl}${normalizedPath}`, {
        ...options,
        headers: retryHeaders,
        cache,
      });
    }
  }

  if (!response.ok) {
    const message = await readErrorMessage(response);

    throw new ApiError(response.status, message);
  }

  if (
    response.status === 204 ||
    response.headers.get("content-length") === "0"
  ) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function apiFetchBlob(
  path: string,
  {
    headers: initialHeaders,
    auth = true,
    includeBranch = true,
    cache = "no-store",
    ...options
  }: ApiFetchOptions = {}
): Promise<Blob> {
  if (typeof window === "undefined") {
    throw new Error("apiFetchBlob فقط در محیط مرورگر قابل استفاده است.");
  }

  const headers = new Headers(initialHeaders);
  headers.delete("Accept");

  if (auth) {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      throw new ApiError(401, "توکن احراز هویت پیدا نشد. لطفاً دوباره وارد شوید.");
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (includeBranch) {
    const branchId = localStorage.getItem("currentBranchId");
    if (!branchId) throw new ApiError(400, "شناسه شعبه فعال پیدا نشد.");
    headers.set("X-Branch-Id", branchId);
  }

    const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const requestUrl = `${baseUrl}${normalizedPath}`;
  let response = await fetch(requestUrl, { ...options, headers, cache });

  if (response.status === 401 && auth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const retryHeaders = new Headers(headers);
      const token = localStorage.getItem("accessToken");
      if (token) retryHeaders.set("Authorization", `Bearer ${token}`);
      if (includeBranch) {
        const branchId = localStorage.getItem("currentBranchId");
        if (branchId) retryHeaders.set("X-Branch-Id", branchId);
      }
      response = await fetch(requestUrl, { ...options, headers: retryHeaders, cache });
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  return response.blob();
}
