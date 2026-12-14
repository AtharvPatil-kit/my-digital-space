import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default function OurSpaceResponsesPage() { redirect("/our-space/owner"); }
