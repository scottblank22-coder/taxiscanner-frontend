"use client";

import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactModal } from "@/components/ContactModal";
import { CareersModal } from "@/components/CareersModal";

const FONT =
  "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

export function SitePage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main
        style={{
          minHeight: "70vh",
          background:
            "linear-gradient(180deg, #EAF7FF 0%, #F8FBFF 38%, #FFFFFF 100%)",
          padding: "140px 16px 72px",
          fontFamily: FONT,
        }}
      >
        <article
          style={{
            width: "100%",
            maxWidth: "820px",
            margin: "0 auto",
            background: "#FFFFFF",
            borderRadius: "24px",
            padding: "32px 22px",
            boxShadow: "0 16px 40px rgba(25, 125, 241, 0.08)",
            boxSizing: "border-box",
          }}
        >
          <p
            style={{
              margin: 0,
              color: "#197DF1",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.16em",
            }}
          >
            {eyebrow}
          </p>
          <h1
            style={{
              margin: "10px 0 18px",
              color: "#0F172A",
              fontSize: "clamp(30px, 5vw, 44px)",
              lineHeight: "115%",
              fontWeight: 800,
            }}
          >
            {title}
          </h1>
          <div
            style={{
              color: "#334155",
              fontSize: "16px",
              lineHeight: "170%",
            }}
          >
            {children}
          </div>
        </article>
      </main>
      <Footer />
      <ContactModal />
      <CareersModal />
    </>
  );
}
