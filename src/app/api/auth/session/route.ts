import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_SESSION_COOKIE,
  callCustomerAuth,
  clearSessionCookie,
} from "@/lib/customerAuthProxy";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }

  try {
    const { status, data } = await callCustomerAuth("me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (status >= 400 || !data.user) {
      const response = NextResponse.json({ user: null });
      response.cookies.set(clearSessionCookie());
      return response;
    }

    return NextResponse.json({ user: data.user });
  } catch {
    return NextResponse.json({ user: null });
  }
}
