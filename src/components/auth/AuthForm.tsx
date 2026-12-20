"use client";

import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const FONT = "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

type AuthMode = "login" | "signup";

export function AuthForm({
  mode,
  passwordReset = false,
}: {
  mode: AuthMode;
  passwordReset?: boolean;
}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/");
    }
  }, [isPending, session, router]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (mode === "signup" && trimmedName.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signup") {
        const result = await authClient.signUp.email({
          name: trimmedName,
          email: trimmedEmail,
          password,
          callbackURL: "/",
        });
        if (result.error) {
          setError(result.error.message || "Could not create your account.");
          return;
        }
      } else {
        const result = await authClient.signIn.email({
          email: trimmedEmail,
          password,
          rememberMe,
          callbackURL: "/",
        });
        if (result.error) {
          setError(result.error.message || "Email or password is incorrect.");
          return;
        }
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "460px",
        background: "#FFFFFF",
        borderRadius: "20px",
        boxShadow: "0 18px 50px rgba(15, 23, 42, 0.10)",
        padding: "36px 32px 32px",
        fontFamily: FONT,
      }}
    >
      <p
        style={{
          margin: 0,
          color: "#45B6ED",
          fontWeight: 700,
          letterSpacing: "0.18em",
          fontSize: "12px",
        }}
      >
        TAXISCANNER
      </p>
      <h1
        style={{
          margin: "10px 0 8px",
          fontSize: "32px",
          lineHeight: "110%",
          fontWeight: 800,
          color: "#0F172A",
        }}
      >
        {mode === "signup" ? "Create your account" : "Welcome back"}
      </h1>
      <p style={{ margin: "0 0 24px", color: "#64748B", fontSize: "15px", lineHeight: "150%" }}>
        {mode === "signup"
          ? "Sign up to save your name on TaxiScanner. You can still compare fares without an account."
          : "Log in to continue. Comparing taxi prices still works without an account."}
      </p>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: "14px" }}>
        {mode === "signup" && (
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>Full name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              placeholder="Your name"
              required
              style={inputStyle}
            />
          </label>
        )}

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            required
            style={inputStyle}
          />
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>Password</span>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder="At least 8 characters"
              required
              minLength={8}
              style={{ ...inputStyle, paddingRight: "44px" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: "#64748B",
                display: "flex",
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {mode === "signup" && (
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#0F172A" }}>Confirm password</span>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              placeholder="Repeat your password"
              required
              minLength={8}
              style={inputStyle}
            />
          </label>
        )}

        {mode === "login" && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", color: "#475569", fontSize: "14px" }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              Keep me signed in
            </label>
            <Link href="/forgot-password" style={{ color: "#197DF1", fontWeight: 700, fontSize: "14px", textDecoration: "none" }}>
              Change password?
            </Link>
          </div>
        )}

        {passwordReset && !error && (
          <p
            style={{
              margin: 0,
              padding: "10px 12px",
              borderRadius: "10px",
              background: "#ECFDF3",
              color: "#166534",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Your password has been updated. Log in with your new password.
          </p>
        )}

        {error && (
          <p
            role="alert"
            style={{
              margin: 0,
              padding: "10px 12px",
              borderRadius: "10px",
              background: "#FEF2F2",
              color: "#B91C1C",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || isPending}
          style={{
            height: "52px",
            border: "none",
            borderRadius: "10px",
            background: "#197DF1",
            color: "#FFFFFF",
            fontWeight: 700,
            fontSize: "16px",
            cursor: submitting ? "wait" : "pointer",
            opacity: submitting ? 0.75 : 1,
          }}
        >
          {submitting
            ? mode === "signup"
              ? "Creating account..."
              : "Signing in..."
            : mode === "signup"
              ? "Sign up"
              : "Log in"}
        </button>
      </form>

      <p style={{ margin: "18px 0 0", textAlign: "center", color: "#64748B", fontSize: "14px" }}>
        {mode === "signup" ? "Already have an account?" : "New to TaxiScanner?"}{" "}
        <Link
          href={mode === "signup" ? "/login" : "/signup"}
          style={{ color: "#197DF1", fontWeight: 700, textDecoration: "none" }}
        >
          {mode === "signup" ? "Log in" : "Sign up"}
        </Link>
      </p>
      <p style={{ margin: "10px 0 0", textAlign: "center" }}>
        <Link href="/" style={{ color: "#64748B", fontSize: "14px", textDecoration: "none" }}>
          Continue without an account
        </Link>
      </p>
    </div>
  );
}

const inputStyle: CSSProperties = {
  width: "100%",
  height: "48px",
  borderRadius: "10px",
  border: "1.5px solid #E2E8F0",
  padding: "0 14px",
  fontSize: "15px",
  outline: "none",
  fontFamily: FONT,
  boxSizing: "border-box",
};
