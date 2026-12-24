"use client";

import { SitePage } from "@/components/SitePage";
import { Button } from "@/components/ui/button";
import { openCareersModal } from "@/lib/careers";

export default function CareersPage() {
  return (
    <SitePage eyebrow="CAREERS" title="Build Your Future With Us">
      <p style={{ margin: "0 0 16px" }}>
        At TaxiScanner, we believe our people are the foundation of our success.
        We are always looking for passionate, talented, and motivated individuals
        who are ready to grow, make a difference, and be part of something
        meaningful. Whether you&apos;re starting your career or looking for your
        next challenge, we offer opportunities to develop your skills, explore
        your potential, and build a rewarding future with us.
      </p>
      <p style={{ margin: "0 0 24px", fontWeight: 700, color: "#0F172A" }}>
        Your talent. Your ambition. Your future. Let&apos;s grow together!
      </p>
      <Button size="lg" onClick={openCareersModal}>
        Explore Career Opportunities
      </Button>
    </SitePage>
  );
}
