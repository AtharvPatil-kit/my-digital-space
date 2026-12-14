import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createOurSpaceOwnerSession, OUR_SPACE_OWNER_COOKIE } from "@/lib/our-space-auth";

export const runtime = "nodejs";
const attempts = new Map<string, { count: number; startedAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function matches(candidate: string, expected: string) {
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const expected = process.env.OUR_SPACE_OWNER_PASSWORD;
  if (!expected || !process.env.OUR_SPACE_SESSION_SECRET) {
    return NextResponse.json({ error: "Owner access is not configured." }, { status: 503 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const previous = attempts.get(ip);
  const current = !previous || now - previous.startedAt > WINDOW_MS ? { count: 0, startedAt: now } : previous;
  if (current.count >= MAX_ATTEMPTS) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  let body: { password?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Enter your dashboard password." }, { status: 400 });
  }
  const password = typeof body.password === "string" ? body.password : "";
  if (!matches(password, expected)) {
    attempts.set(ip, { ...current, count: current.count + 1 });
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  attempts.delete(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(OUR_SPACE_OWNER_COOKIE, createOurSpaceOwnerSession(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/our-space/owner", maxAge: 60 * 60 * 12,
  });
  return response;
}
