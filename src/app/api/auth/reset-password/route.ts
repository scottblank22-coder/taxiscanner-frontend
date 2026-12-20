import { NextRequest, NextResponse } from "next/server";
import { authError, callCustomerAuth, clearSessionCookie } from "@/lib/customerAuthProxy";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { status, data } = await callCustomerAuth("reset-password", {
      method: "POST",
      body: JSON.stringify({
        email: body?.email,
        token: body?.token,
        password: body?.password,
        password_confirmation: body?.password_confirmation,
      }),
    });

    if (status >= 400) {
      const message = data.message || "This reset link is invalid or has expired.";
      return NextResponse.json({ success: false, message, error: { message } }, { status });
    }

    const response = NextResponse.json({
      success: true,
      message: data.message || "Your password has been updated. You can log in now.",
    });
    response.cookies.set(clearSessionCookie());
    return response;
  } catch {
    return authError("Could not reset your password. Please try again.");
  }
}
