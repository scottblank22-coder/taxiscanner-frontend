"use client";

import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const FONT = "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

export function ChangePasswordForm() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (currentPassword.length < 8) {
      setError("Please enter your current password.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password === currentPassword) {
      setError("Choose a new password that is different from the current one.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.changePassword({ currentPassword, password });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
      setMessage(result.message || "Your password has been updated.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !session?.user) {
    return (
      <div style={cardStyle}>
        <p style={{ margin: 0, color: "#64748B" }}>Checking your account...</p>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <p style={eyebrowStyle}>TAXISCANNER</p>
      <h1 style={titleStyle}>Change password</h1>
      <p style={copyStyle}>
        Enter your current password, then choose a new one. No email is needed.
      </p>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: "14px" }}>
        <label style={{ display: "grid", gap: "6px" }}>
          <span style={labelStyle}>Current password</span>
          <input
            type={showPassword ? "text" : "password"}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="Current password"
            required
            minLength={8}
            style={inputStyle}
          />
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={labelStyle}>New password</span>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
              minLength={8}
              style={{ ...inputStyle, paddingRight: "44px" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={eyeButtonStyle}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={labelStyle}>Confirm new password</span>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            placeholder="Repeat your new password"
            required
            minLength={8}
            style={inputStyle}
          />
        </label>

        {error && (
          <p role="alert" style={errorStyle}>
            {error}
          </p>
        )}
        {message && <p style={successStyle}>{message}</p>}

        <button type="submit" disabled={submitting} style={buttonStyle(submitting)}>
          {submitting ? "Updating password..." : "Update password"}
        </button>
      </form>

      <p style={{ margin: "18px 0 0", textAlign: "center" }}>
        <Link href="/" style={{ color: "#197DF1", fontWeight: 700, fontSize: "14px", textDecoration: "none" }}>
          Back to compare
        </Link>
      </p>
    </div>
  );
}

const cardStyle: CSSProperties = {
  width: "100%",
  maxWidth: "460px",
  background: "#FFFFFF",
  borderRadius: "20px",
  boxShadow: "0 18px 50px rgba(15, 23, 42, 0.10)",
  padding: "36px 32px 32px",
  fontFamily: FONT,
};

const eyebrowStyle: CSSProperties = {
  margin: 0,
  color: "#45B6ED",
  fontWeight: 700,
  letterSpacing: "0.18em",
  fontSize: "12px",
};

const titleStyle: CSSProperties = {
  margin: "10px 0 8px",
  fontSize: "32px",
  lineHeight: "110%",
  fontWeight: 800,
  color: "#0F172A",
};

const copyStyle: CSSProperties = {
  margin: "0 0 24px",
  color: "#64748B",
  fontSize: "15px",
  lineHeight: "150%",
};

const labelStyle: CSSProperties = {
  fontSize: "13px",
  fontWeight: 700,
  color: "#0F172A",
};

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

const eyeButtonStyle: CSSProperties = {
  position: "absolute",
  right: "12px",
  top: "50%",
  transform: "translateY(-50%)",
  border: "none",
  background: "transparent",
  cursor: "pointer",
  color: "#64748B",
  display: "flex",
};

const errorStyle: CSSProperties = {
  margin: 0,
  padding: "10px 12px",
  borderRadius: "10px",
  background: "#FEF2F2",
  color: "#B91C1C",
  fontSize: "14px",
  fontWeight: 600,
};

const successStyle: CSSProperties = {
  margin: 0,
  padding: "10px 12px",
  borderRadius: "10px",
  background: "#ECFDF3",
  color: "#166534",
  fontSize: "14px",
  fontWeight: 600,
};

function buttonStyle(submitting: boolean): CSSProperties {
  return {
    height: "52px",
    border: "none",
    borderRadius: "10px",
    background: "#197DF1",
    color: "#FFFFFF",
    fontWeight: 700,
    fontSize: "16px",
    cursor: submitting ? "wait" : "pointer",
    opacity: submitting ? 0.75 : 1,
  };
}
