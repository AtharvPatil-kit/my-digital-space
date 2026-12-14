import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { OUR_SPACE_COOKIE, verifyOurSpaceSession } from "@/lib/our-space-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!verifyOurSpaceSession(request.cookies.get(OUR_SPACE_COOKIE)?.value)) {
    return NextResponse.json({ error: "Please unlock the letter first." }, { status: 401 });
  }

  let body: { answer?: unknown; feelings?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Write a message or choose YES or NO." }, { status: 400 });
  }

  const answer = body.answer === undefined ? null : body.answer;
  const feelings = typeof body.feelings === "string" ? body.feelings.trim() : "";
  if (answer !== null && answer !== "YES" && answer !== "NO") {
    return NextResponse.json({ error: "Choose YES or NO." }, { status: 400 });
  }
  if (feelings.length > 5000) {
    return NextResponse.json({ error: "Please keep your message under 5,000 characters." }, { status: 400 });
  }
  if (answer === null && !feelings) {
    return NextResponse.json({ error: "Write something or choose YES or NO before sending." }, { status: 400 });
  }

  const url = process.env.OUR_SPACE_SUPABASE_URL;
  const serviceKey = process.env.OUR_SPACE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Responses are not configured yet." }, { status: 503 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await supabase.from("our_space_submissions").insert({
    answer,
    feelings: feelings || null,
  });

  if (error) {
    console.error("Our Space submission insert failed:", error.message);
    return NextResponse.json({ error: "Your message couldn't be saved. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
