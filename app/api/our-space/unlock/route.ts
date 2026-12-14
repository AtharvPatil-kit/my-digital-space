import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createOurSpaceSession, OUR_SPACE_COOKIE, OUR_SPACE_SESSION_MAX_AGE } from "@/lib/our-space-auth";

export const runtime = "nodejs";
const attempts = new Map<string, { count: number; startedAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function matchesPassword(candidate: string, expected: string) {
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const expected = process.env.OUR_SPACE_PASSWORD;
  if (!expected || !process.env.OUR_SPACE_SESSION_SECRET) {
    return NextResponse.json({ error: "Private access is not configured yet." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const previous = attempts.get(ip);
  const current = !previous || now - previous.startedAt > WINDOW_MS ? { count: 0, startedAt: now } : previous;
  if (current.count >= MAX_ATTEMPTS) {
    return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  }

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter the four-digit code." }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[0-9]{4}$/.test(password) || !matchesPassword(password, expected)) {
    attempts.set(ip, { ...current, count: current.count + 1 });
    return NextResponse.json({ error: "That code doesn't match. Try again." }, { status: 401 });
  }

  attempts.delete(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(OUR_SPACE_COOKIE, createOurSpaceSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: OUR_SPACE_SESSION_MAX_AGE,
  });
  return response;
}
