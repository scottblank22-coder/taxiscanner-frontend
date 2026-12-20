import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_SESSION_COOKIE,
  authError,
  callCustomerAuth,
} from "@/lib/customerAuthProxy";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value;
  if (!token) {
    return authError("Please log in to change your password.", 401);
  }

  try {
    const body = await request.json();
    const { status, data } = await callCustomerAuth("change-password", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        current_password: body?.current_password,
        password: body?.password,
        password_confirmation: body?.password_confirmation,
      }),
    });

    if (status >= 400) {
      const message =
        status === 429
          ? "Please wait a minute before trying again."
          : data.message || "Could not change your password.";
      return NextResponse.json({ success: false, message, error: { message } }, { status });
    }

    return NextResponse.json({
      success: true,
      message: data.message || "Your password has been updated.",
    });
  } catch {
    return authError("Could not change your password. Please try again.");
  }
}
