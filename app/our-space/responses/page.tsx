import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private responses | My Digital Space" };

export default async function OurSpaceResponsesPage() {
  const authClient = await createSupabaseServerClient();
  const { data: { user } } = await authClient.auth.getUser();
  if (!user) redirect("/login");
  const ownerEmail = process.env.OUR_SPACE_OWNER_EMAIL?.toLowerCase();
  if (!ownerEmail || user.email?.toLowerCase() !== ownerEmail) {
    return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}><p>Not found.</p></main>;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return <main style={{ minHeight: "100vh", padding: 40, fontFamily: "sans-serif" }}><h1>Response storage is not configured.</h1><p>Set the server-side Supabase service role key to enable private response viewing.</p></main>;
  }
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await admin.from("our_space_responses").select("answer, submitted_at").eq("id", 1).maybeSingle();
  return (
    <main style={{ minHeight: "100vh", background: "#171614", color: "#f1e9df", padding: "72px 24px", fontFamily: "Arial, sansֻǱ˞