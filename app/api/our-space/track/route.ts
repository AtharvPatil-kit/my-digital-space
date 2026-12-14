import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const url = process.env.OUR_SPACE_SUPABASE_URL;
  const serviceKey = process.env.OUR_SPACE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: "Tracking unavailable." }, { status: 503 });
  const existing = request.cookies.get("our-space-visitor")?.value;
  const visitorId = existing && /^[0-9a-f-]{36}$/i.test(existing) ? existing : randomUUID();
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error } = await admin.rpc("record_our_space_visit", { p_visitor_id: visitorId });
  if (error) {
    console.error("Our Space visit tracking failed:", error.message);
    return NextResponse.json({ error: "Tracking unavailable." }, { status: 500 });
  }
  const response = NextResponse.json({ ok: true });
  if (!existing) response.cookies.set("our-space-visitor", visitorId, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/our-space", maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
