import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";

export async function GET() {
  await connection();
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({
    authenticated: true,
    userId: ctx.userId,
    email: ctx.email,
    role: ctx.role,
    profile: ctx.profile,
  });
}
