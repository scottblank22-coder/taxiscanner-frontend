import { NextRequest, NextResponse } from "next/server";
import {
  authError,
  callCustomerAuth,
  sessionCookie,
} from "@/lib/customerAuthProxy";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const remember = body?.remember !== false;
    const { status, data } = await callCustomerAuth("login", {
      method: "POST",
      body: JSON.stringify({
        email: body?.email,
        password: body?.password,
        remember,
      }),
    });

    if (status >= 400 || !data.token || !data.user) {
      const message = data.message || "Invalid email or password.";
      return NextResponse.json({ success: false, message, error: { message } }, { status: status || 401 });
    }

    const response = NextResponse.json({ success: true, user: data.user });
    response.cookies.set(sessionCookie(data.token, remember));
    return response;
  } catch {
    return authError("Could not sign in. Please try again.");
  }
}
