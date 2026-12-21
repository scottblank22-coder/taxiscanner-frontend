import { NextRequest, NextResponse } from "next/server";
import { getBackendApiBase } from "@/lib/backendAdmin";

type ContactPayload = {
  success?: boolean;
  message?: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const bases = contactBases();
    let lastError: unknown;

    for (const base of bases) {
      try {
        const response = await fetch(`${base}contact`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: body?.name,
            email: body?.email,
            phone: body?.phone,
            topic: body?.topic,
            message: body?.message,
          }),
          cache: "no-store",
        });
        const data = (await response.json().catch(() => ({}))) as ContactPayload;
        const message =
          response.status === 429
            ? "Please wait a minute before sending another message."
            : data.message || (response.ok ? "Thanks, we received your message." : "Could not send your message.");

        return NextResponse.json(
          {
            success: response.ok && data.success !== false,
            message,
            error: response.ok ? undefined : { message },
          },
          { status: response.status }
        );
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError instanceof Error ? lastError : new Error("Contact service unavailable");
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Could not send your message. Please try again.",
        error: { message: "Could not send your message. Please try again." },
      },
      { status: 500 }
    );
  }
}

function contactBases(): string[] {
  const configured = getBackendApiBase();
  const live = "https://taxiscanner-backend.vercel.app/api/v1/";
  return configured === live ? [configured] : [configured, live];
}
