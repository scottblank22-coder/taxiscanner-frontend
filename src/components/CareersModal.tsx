"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { CAREERS_EVENT } from "@/lib/careers";

const FONT =
  "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

export function CareersModal() {
  const titleId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(CAREERS_EVENT, show);
    return () => window.removeEventListener(CAREERS_EVENT, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div style={overlayStyle} onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        style={cardStyle}
      >
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" style={closeStyle}>
          <X size={18} />
        </button>

        <p style={eyebrowStyle}>CAREERS</p>
        <h2 id={titleId} style={titleStyle}>
          Build Your Future With Us
        </h2>
        <p style={copyStyle}>
          At TaxiScanner, we believe our people are the foundation of our success.
          We are always looking for passionate, talented, and motivated individuals
          who are ready to grow, make a difference, and be part of something
          meaningful. Whether you&apos;re starting your career or looking for your
          next challenge, we offer opportunities to develop your skills, explore
          your potential, and build a rewarding future with us.
        </p>
        <p style={closingStyle}>
          Your talent. Your ambition. Your future. Let&apos;s grow together!
        </p>
      </div>
    </div>
  );
}

const overlayStyle: CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 80,
  background: "rgba(15, 23, 42, 0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px 16px",
  overflowY: "auto",
};

const cardStyle: CSSProperties = {
  position: "relative",
  width: "100%",
  maxWidth: "640px",
  maxHeight: "min(86vh, 760px)",
  overflowY: "auto",
  background: "#FFFFFF",
  borderRadius: "20px",
  padding: "28px 24px 26px",
  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
  fontFamily: FONT,
  boxSizing: "border-box",
};

const closeStyle: CSSProperties = {
  position: "absolute",
  top: "14px",
  right: "14px",
  width: "36px",
  height: "36px",
  border: "none",
  borderRadius: "50%",
  background: "#F1F5F9",
  color: "#0F172A",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

const eyebrowStyle: CSSProperties = {
  margin: 0,
  color: "#197DF1",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.16em",
};

const titleStyle: CSSProperties = {
  margin: "8px 36px 16px 0",
  fontSize: "28px",
  lineHeight: "120%",
  fontWeight: 800,
  color: "#0F172A",
};

const copyStyle: CSSProperties = {
  margin: 0,
  color: "#334155",
  fontSize: "15px",
  lineHeight: "160%",
};

const closingStyle: CSSProperties = {
  margin: "18px 0 0",
  color: "#0F172A",
  fontSize: "16px",
  lineHeight: "150%",
  fontWeight: 700,
};
