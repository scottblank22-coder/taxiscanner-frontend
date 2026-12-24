"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { LEARN_MORE_EVENT } from "@/lib/learnMore";

const FONT =
  "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

const differences = [
  {
    title: "Price Transparency",
    text: "Compare prices from different taxi firms in one place.",
  },
  {
    title: "Save Time",
    text: "Find what you're looking for without visiting multiple websites.",
  },
  {
    title: "Smart Choices",
    text: "Explore different taxi firms and make informed decisions.",
  },
  {
    title: "Convenience",
    text: "Enjoy a simple and easy-to-use comparison experience.",
  },
  {
    title: "Better Value",
    text: "Discover competitive prices and great service opportunities.",
  },
];

export function LearnMoreModal() {
  const titleId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(LEARN_MORE_EVENT, show);
    return () => window.removeEventListener(LEARN_MORE_EVENT, show);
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
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          style={closeStyle}
        >
          <X size={18} />
        </button>

        <p style={eyebrowStyle}>TAXISCANNER</p>
        <h2 id={titleId} style={titleStyle}>
          What Makes Us Different?
        </h2>

        <ul style={listStyle}>
          {differences.map((item) => (
            <li key={item.title} style={itemStyle}>
              <strong>{item.title}:</strong> {item.text}
            </li>
          ))}
        </ul>

        <h3 style={subheadStyle}>Our Mission</h3>
        <p style={copyStyle}>
          To empower users with the information and tools they need to book
          rides confidently, compare effortlessly, and get more value for their
          money.
        </p>

        <h3 style={subheadStyle}>Our Vision</h3>
        <p style={copyStyle}>
          To become a trusted destination for price comparison, helping people
          make better decisions every day.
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

const listStyle: CSSProperties = {
  margin: "0 0 8px",
  paddingLeft: "18px",
  display: "grid",
  gap: "10px",
};

const itemStyle: CSSProperties = {
  color: "#334155",
  fontSize: "15px",
  lineHeight: "155%",
};

const subheadStyle: CSSProperties = {
  margin: "20px 0 8px",
  fontSize: "20px",
  fontWeight: 800,
  color: "#0F172A",
};

const copyStyle: CSSProperties = {
  margin: 0,
  color: "#334155",
  fontSize: "15px",
  lineHeight: "160%",
};
