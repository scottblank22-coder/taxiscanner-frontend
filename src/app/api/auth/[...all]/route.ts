import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true });
}

export async function POST() {
  return NextResponse.json(
    { message: "Use /api/auth/login or /api/auth/signup." },
    { status: 404 }
  );
}
