import { cookies } from "next/headers";
import OwnerLogin from "./owner-login";
import { createClient } from "@supabase/supabase-js";
import { OUR_SPACE_OWNER_COOKIE, verifyOurSpaceOwnerSession } from "@/lib/our-space-auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private dashboard", robots: { index: false, follow: false } };

export default async function OurSpaceOwnerPage() {
  const cookieStore = await cookies();
  if (!verifyOurSpaceOwnerSession(cookieStore.get(OUR_SPACE_OWNER_COOKIE)?.value)) return <OwnerLogin />;

  const url = process.env.OUR_SPACE_SUPABASE_URL;
  const serviceKey = process.env.OUR_SPACE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return <main style={{padding:40}}>Dashboard storage is not configured yet. Add the server-only Supabase service role key in Vercel.</main>;

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const [{ count, error: uniqueError }, { data: visits, error: visitsError }, { data: submissions, error: submissionsError }] = await Promise.all([
    admin.from("our_space_visitors").select("*", { count: "exact", head: true }),
    admin.from("our_space_visitors").select("visit_count"),
    admin.from("our_space_submissions").select("id, answer, feelings, submitted_at").order("submitted_at", { ascending: false }).limit(100),
  ]);
  const totalVisits = (visits ?? []).reduce((sum, row) => sum + Number(row.visit_count || 0), 0);
  const statsFailed = uniqueError || visitsError;
  return <main style={{ minHeight: "100vh", background: "#171614", color: "#f1e9df", padding: "64px 24px", fontFamily: "Arial,sans-serif" }}>
    <section style={{ width: "min(100%, 760px)", margin: "0 auto" }}>
      <p style={{ color: "#b89a75", letterSpacing: ".18em", fontSize: 11 }}>PRIVATE · OWNER ONLY</p>
      <h1 style={{ fontFamily: "Georgia,serif", fontWeight: 400, fontSize: 42 }}>Your dashboard</h1>
      <p style={{ color: "#b6a99b" }}>Anonymous visits to /our-space. A browser is not necessarily one person.</p>
      {statsFailed ? <p>Could not load visitor statistics. Check the database migration.</p> : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:16,marginTop:32}}>
        <div style={{border:"1px solid #544838",padding:24}}><p style={{color:"#b6a99b"}}>Unique browsers</p><strong style={{fontSize:42}}>{count ?? 0}</strong></div>
        <div style={{border:"1px solid #544838",padding:24}}><p style={{color:"#b6a99b"}}>Total opens</p><strong style={{fontSize:42}}>{totalVisits}</strong></div>
      </div>}
      <section style={{borderTop:"1px solid #544838",marginTop:36,paddingTop:24}}>
        <p style={{color:"#b89a75",letterSpacing:".15em",fontSize:11}}>HER MESSAGES · LATEST 100</p>
        {submissionsError ? <p>Could not load submissions. Apply the new submissions migration in Supabase.</p> :
          submissions?.length ? <div style={{display:"grid",gap:16,marginTop:20}}>
            {submissions.map((item) => <article key={item.id} style={{border:"1px solid #544838",padding:20}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
                <strong style={{fontSize:22,fontWeight:400}}>{item.answer ?? "Feelings only"}</strong>
                <time style={{color:"#b6a99b",fontSize:12}}>{new Date(item.submitted_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</time>
              </div>
              {item.feelings && <p style={{whiteSpace:"pre-wrap",lineHeight:1.8,color:"#e2d8cc",marginBottom:0}}>{item.feelings}</p>}
            </article>)}
          </div> : <p style={{color:"#b6a99b"}}>No messages received yet.</p>}
      </section>
      <p style={{color:"#8e8377",fontSize:12,marginTop:36}}>Every submission is saved separately, including repeat answers. No names, email addresses, IP addresses or device details are stored. Stats count page opens, not whether the letter was read.</p>
    </section>
  </main>;
}
