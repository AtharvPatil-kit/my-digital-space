import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { OUR_SPACE_COOKIE, verifyOurSpaceSession } from "@/lib/our-space-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!verifyOurSpaceSession(request.cookies.get(OUR_SPACE_COOKIE)?.value)) {
    return NextResponse.json({ error: "Please unlock the letter first." }, { status: 401 });
  }

  let body: { answer?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Choose YES or NO." }, { status: 400 });
  }
  if (body.answer !== "YES" && body.answer !== "NO") {
    return NextResponse.json({ error: "Choose YES or NO." }, { status: 400 });
  }

  const url = process.env.OUR_SPACE_SUPABASE_URL;
  const serviceKey = process.env.OUR_SPACE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Responses are not configured yet." }, { status: 503 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await supabase.from("our_space_responses").insert({
    id: 1,
    answer: body.answer,
  });

  if (error?.code === "23505") {
    return NextResponse.json({ error: "A response has already been sent." }, { status: 409 });
  }
  if (error) {
    console.error("Our Space response insert failed:", error.message);
    return NextResponse.json({ error: "Your response couldn't be saved. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
