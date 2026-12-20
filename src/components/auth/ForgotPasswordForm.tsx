"use client";

import { useEffect, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const FONT = "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/change-password");
    }
  }, [isPending, session, router]);

  return (
    <div style={cardStyle}>
      <p style={eyebrowStyle}>TAXISCANNER</p>
      <h1 style={titleStyle}>Change password</h1>
      <p style={copyStyle}>
        Password reset does not use email. Log in with your current password, then set a new one from your account.
      </p>
      <Link href="/login" style={buttonStyle}>
        Log in to change password
      </Link>
      <p style={{ margin: "18px 0 0", textAlign: "center" }}>
        <Link href="/" style={{ color: "#64748B", fontSize: "14px", textDecoration: "none" }}>
          Continue without an account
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

const buttonStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "52px",
  borderRadius: "10px",
  background: "#197DF1",
  color: "#FFFFFF",
  fontWeight: 700,
  fontSize: "16px",
  textDecoration: "none",
};
