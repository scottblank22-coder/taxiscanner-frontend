import { NextRequest, NextResponse } from "next/server";
import { authError, callCustomerAuth } from "@/lib/customerAuthProxy";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { status, data } = await callCustomerAuth("forgot-password", {
      method: "POST",
      body: JSON.stringify({
        email: body?.email,
        reset_base: request.nextUrl.origin,
      }),
    });

    if (status >= 400) {
      const message =
        status === 429
          ? "Please wait a minute before requesting another reset link."
          : data.message || "Could not start a password reset.";
      return NextResponse.json({ success: false, message, error: { message } }, { status });
    }

    return NextResponse.json({
      success: true,
      message: data.message || "If an account exists for that email, we sent a reset link.",
      ...(data.reset_url ? { reset_url: data.reset_url } : {}),
    });
  } catch {
    return authError("Could not start a password reset. Please try again.");
  }
}
