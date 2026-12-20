import { NextRequest, NextResponse } from "next/server";
import {
  authError,
  callCustomerAuth,
  sessionCookie,
} from "@/lib/customerAuthProxy";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { status, data } = await callCustomerAuth("signup", {
      method: "POST",
      body: JSON.stringify(body),
    });

    if (status >= 400 || !data.token || !data.user) {
      const message = data.message || "Could not create your account.";
      return NextResponse.json({ success: false, message, error: { message } }, { status: status || 400 });
    }

    const response = NextResponse.json({ success: true, user: data.user });
    response.cookies.set(sessionCookie(data.token, true));
    return response;
  } catch {
    return authError("Could not create your account. Please try again.");
  }
}
