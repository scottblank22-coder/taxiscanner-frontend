"use client";

import { FormEvent, useEffect, useId, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { CONTACT_EVENT } from "@/lib/contact";

const FONT = "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

const TOPICS = [
  { value: "general", label: "General enquiry" },
  { value: "booking", label: "Booking or fare question" },
  { value: "operator", label: "Taxi operator partnership" },
  { value: "other", label: "Something else" },
];

export function ContactModal() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("general");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const show = () => {
      setOpen(true);
      setError(null);
    };
    const onHash = () => {
      if (window.location.hash === "#contact") show();
    };

    window.addEventListener(CONTACT_EVENT, show);
    window.addEventListener("hashchange", onHash);
    onHash();

    return () => {
      window.removeEventListener(CONTACT_EVENT, show);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setError(null);
    if (window.location.hash === "#contact") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!email.trim().includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please write a message of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic,
          message: message.trim(),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error?.message || data?.message || "Could not send your message.");
        return;
      }
      setSuccess(data?.message || "Thanks, we received your message. We will get back to you soon.");
      setName("");
      setEmail("");
      setPhone("");
      setTopic("general");
      setMessage("");
    } catch {
      setError("Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="presentation"
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        background: "rgba(15, 23, 42, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 16px",
        fontFamily: FONT,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        style={cardStyle}
      >
        <button type="button" onClick={close} aria-label="Close contact form" style={closeStyle}>
          <X size={18} />
        </button>

        <p style={eyebrowStyle}>TAXISCANNER</p>
        <h2 id={titleId} style={titleStyle}>
          Contact us
        </h2>
        <p style={copyStyle}>
          Send a message and the TaxiScanner team will get back to you.
        </p>

        {success ? (
          <div>
            <p style={successStyle}>{success}</p>
            <button type="button" onClick={close} style={buttonStyle(false)}>
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "grid", gap: "14px", gridTemplateColumns: "1fr 1fr" }} className="contact-grid">
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Full name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  placeholder="Your name"
                  required
                  style={inputStyle}
                />
              </label>
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Email</span>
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
            </div>

            <div style={{ display: "grid", gap: "14px", gridTemplateColumns: "1fr 1fr" }} className="contact-grid">
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Phone optional</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  placeholder="07xxx xxxxxx"
                  style={inputStyle}
                />
              </label>
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Topic</span>
                <select value={topic} onChange={(event) => setTopic(event.target.value)} style={inputStyle}>
                  {TOPICS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label style={{ display: "grid", gap: "6px" }}>
              <span style={labelStyle}>Message</span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="How can we help?"
                required
                minLength={10}
                rows={5}
                style={{ ...inputStyle, height: "128px", padding: "12px 14px", resize: "vertical" }}
              />
            </label>

            {error && (
              <p role="alert" style={errorStyle}>
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} style={buttonStyle(submitting)}>
              {submitting ? "Sending..." : "Send message"}
            </button>
          </form>
        )}
      </div>
      <style>{`
        @media (max-width: 640px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

const cardStyle: CSSProperties = {
  width: "100%",
  maxWidth: "560px",
  maxHeight: "92vh",
  overflowY: "auto",
  background: "#FFFFFF",
  borderRadius: "20px",
  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
  padding: "32px 28px 28px",
  position: "relative",
};

const closeStyle: CSSProperties = {
  position: "absolute",
  top: "16px",
  right: "16px",
  width: "36px",
  height: "36px",
  border: "none",
  borderRadius: "10px",
  background: "#F1F5F9",
  color: "#0F172A",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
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
  fontSize: "30px",
  lineHeight: "110%",
  fontWeight: 800,
  color: "#0F172A",
};

const copyStyle: CSSProperties = {
  margin: "0 0 22px",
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
  background: "#FFFFFF",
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
  margin: "0 0 18px",
  padding: "12px 14px",
  borderRadius: "10px",
  background: "#ECFDF3",
  color: "#166534",
  fontSize: "14px",
  fontWeight: 600,
};

function buttonStyle(submitting: boolean): CSSProperties {
  return {
    height: "52px",
    width: "100%",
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
