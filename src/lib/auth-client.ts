"use client";

import { useEffect, useState } from "react";

type AuthUser = {
  id: number;
  name: string;
  email: string;
};

type SessionState = {
  user: AuthUser;
} | null;

type AuthResult = {
  error?: { message: string };
  data?: { user: AuthUser };
};

async function readError(response: Response, fallback: string): Promise<string> {
  const data = await response.json().catch(() => null);
  return data?.error?.message || data?.message || fallback;
}

const AUTH_EVENT = "taxiscanner:auth-changed";

function notifyAuthChanged() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

async function loadSession(): Promise<SessionState> {
  const response = await fetch("/api/auth/session", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  return payload?.user ? { user: payload.user } : null;
}

export function useSession() {
  const [data, setData] = useState<SessionState>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    let active = true;

    const refresh = () => {
      loadSession()
        .then((session) => {
          if (active) setData(session);
        })
        .catch(() => {
          if (active) setData(null);
        })
        .finally(() => {
          if (active) setIsPending(false);
        });
    };

    refresh();
    window.addEventListener(AUTH_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(AUTH_EVENT, refresh);
    };
  }, []);

  return { data, isPending };
}

async function signUpEmail(input: {
  name: string;
  email: string;
  password: string;
  callbackURL?: string;
}): Promise<AuthResult> {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      password: input.password,
    }),
  });

  if (!response.ok) {
    return { error: { message: await readError(response, "Could not create your account.") } };
  }

  const data = await response.json();
  notifyAuthChanged();
  return { data: { user: data.user } };
}

async function signInEmail(input: {
  email: string;
  password: string;
  rememberMe?: boolean;
  callbackURL?: string;
}): Promise<AuthResult> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
      remember: input.rememberMe !== false,
    }),
  });

  if (!response.ok) {
    return { error: { message: await readError(response, "Email or password is incorrect.") } };
  }

  const data = await response.json();
  notifyAuthChanged();
  return { data: { user: data.user } };
}

async function changePassword(input: {
  currentPassword: string;
  password: string;
}): Promise<AuthResult & { message?: string }> {
  const response = await fetch("/api/auth/change-password", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      current_password: input.currentPassword,
      password: input.password,
      password_confirmation: input.password,
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return { error: { message: data?.error?.message || data?.message || "Could not change your password." } };
  }

  return { message: data?.message };
}

async function requestPasswordReset(email: string): Promise<AuthResult & { message?: string; resetUrl?: string }> {
  const response = await fetch("/api/auth/forgot-password", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return { error: { message: data?.error?.message || data?.message || "Could not start a password reset." } };
  }

  return {
    message: data?.message,
    resetUrl: typeof data?.reset_url === "string" ? data.reset_url : undefined,
  };
}

async function resetPassword(input: {
  email: string;
  token: string;
  password: string;
}): Promise<AuthResult & { message?: string }> {
  const response = await fetch("/api/auth/reset-password", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      token: input.token,
      password: input.password,
      password_confirmation: input.password,
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    return { error: { message: data?.error?.message || data?.message || "This reset link is invalid or has expired." } };
  }

  notifyAuthChanged();
  return { message: data?.message };
}

async function signOut() {
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });
  notifyAuthChanged();
}

export const authClient = {
  useSession,
  signUp: { email: signUpEmail },
  signIn: { email: signInEmail },
  changePassword,
  requestPasswordReset,
  resetPassword,
  signOut,
};

export const { signIn, signUp } = authClient;
