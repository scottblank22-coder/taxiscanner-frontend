import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_SESSION_COOKIE,
  callCustomerAuth,
  clearSessionCookie,
} from "@/lib/customerAuthProxy";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value;

  if (token) {
    try {
      await callCustomerAuth("logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
    } catch {
      // Cookie is cleared even if the backend session is already gone.
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(clearSessionCookie());
  return response;
}
