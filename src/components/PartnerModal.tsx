"use client";

import { FormEvent, useEffect, useId, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { PARTNER_EVENT } from "@/lib/partner";

const FONT = "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

const FLEET_SIZES = [
  { value: "1-5", label: "1 to 5 vehicles" },
  { value: "6-15", label: "6 to 15 vehicles" },
  { value: "16-40", label: "16 to 40 vehicles" },
  { value: "40+", label: "More than 40 vehicles" },
];

export function PartnerModal() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [fleet, setFleet] = useState("1-5");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const show = () => {
      setOpen(true);
      setError(null);
      setSuccess(null);
    };

    window.addEventListener(PARTNER_EVENT, show);
    return () => window.removeEventListener(PARTNER_EVENT, show);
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
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (company.trim().length < 2) {
      setError("Please enter your company name.");
      return;
    }
    if (!email.trim().includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.trim().length < 7) {
      setError("Please enter a contact phone number.");
      return;
    }
    if (area.trim().length < 2) {
      setError("Please enter the town or area you cover.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please tell us a little about your service.");
      return;
    }

    const fleetLabel = FLEET_SIZES.find((item) => item.value === fleet)?.label || fleet;
    const composedMessage = [
      `Company: ${company.trim()}`,
      `Coverage area: ${area.trim()}`,
      `Fleet size: ${fleetLabel}`,
      `Phone: ${phone.trim()}`,
      "",
      message.trim(),
    ].join("\n");

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic: "operator",
          message: composedMessage,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error?.message || data?.message || "Could not send your partnership request.");
        return;
      }
      setSuccess("Thanks, we received your partnership request. We will get back to you soon.");
      setName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setArea("");
      setFleet("1-5");
      setMessage("");
    } catch {
      setError("Could not send your partnership request. Please try again.");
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
        <button type="button" onClick={close} aria-label="Close partner form" style={closeStyle}>
          <X size={18} />
        </button>

        <p style={eyebrowStyle}>TAXISCANNER</p>
        <h2 id={titleId} style={titleStyle}>
          Become a partner
        </h2>
        <p style={copyStyle}>
          Tell us about your taxi business and we will get back to you about joining TaxiScanner.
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
            <div style={{ display: "grid", gap: "14px", gridTemplateColumns: "1fr 1fr" }} className="partner-grid">
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Contact name</span>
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
                <span style={labelStyle}>Company name</span>
                <input
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  autoComplete="organization"
                  placeholder="Your taxi company"
                  required
                  style={inputStyle}
                />
              </label>
            </div>

            <div style={{ display: "grid", gap: "14px", gridTemplateColumns: "1fr 1fr" }} className="partner-grid">
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Work email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="you@company.com"
                  required
                  style={inputStyle}
                />
              </label>
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Phone</span>
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  placeholder="07xxx xxxxxx"
                  required
                  style={inputStyle}
                />
              </label>
            </div>

            <div style={{ display: "grid", gap: "14px", gridTemplateColumns: "1fr 1fr" }} className="partner-grid">
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Town or coverage area</span>
                <input
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  placeholder="e.g. Manchester"
                  required
                  style={inputStyle}
                />
              </label>
              <label style={{ display: "grid", gap: "6px" }}>
                <span style={labelStyle}>Fleet size</span>
                <select value={fleet} onChange={(event) => setFleet(event.target.value)} style={inputStyle}>
                  {FLEET_SIZES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label style={{ display: "grid", gap: "6px" }}>
              <span style={labelStyle}>About your service</span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Tell us about your fleet, hours and the areas you cover."
                required
                minLength={10}
                rows={4}
                style={{ ...inputStyle, height: "112px", padding: "12px 14px", resize: "vertical" }}
              />
            </label>

            {error && (
              <p role="alert" style={errorStyle}>
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} style={buttonStyle(submitting)}>
              {submitting ? "Sending..." : "Send partnership request"}
            </button>
          </form>
        )}
      </div>
      <style>{`
        @media (max-width: 640px) {
          .partner-grid { grid-template-columns: 1fr !important; }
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
