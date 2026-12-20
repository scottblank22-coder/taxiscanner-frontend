import { NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/backendAdmin";

export const CUSTOMER_SESSION_COOKIE = "ts_customer_session";

type AuthPayload = {
  success?: boolean;
  message?: string;
  token?: string;
  remember?: boolean;
  user?: { id: number; name: string; email: string } | null;
  reset_url?: string;
};

export async function callCustomerAuth(
  path: string,
  init: RequestInit = {}
): Promise<{ status: number; data: AuthPayload }> {
  const bases = authBases();
  let lastError: unknown;

  for (const base of bases) {
    try {
      const response = await fetch(`${base}auth/${path}`, {
        ...init,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(init.headers || {}),
        },
        cache: "no-store",
      });
      const data = (await response.json().catch(() => ({}))) as AuthPayload;
      return { status: response.status, data };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Auth service unavailable");
}

function authBases(): string[] {
  const configured = getBackendApiBase();
  const live = "https://taxiscanner-backend.vercel.app/api/v1/";
  return configured === live ? [configured] : [configured, live];
}

export function sessionCookie(token: string, remember: boolean) {
  return {
    name: CUSTOMER_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(remember ? { maxAge: 60 * 60 * 24 * 14 } : {}),
  };
}

export function clearSessionCookie() {
  return {
    name: CUSTOMER_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}

export function authError(message: string, status = 500) {
  return NextResponse.json({ success: false, message, error: { message } }, { status });
}
