import { cookies } from "next/headers";
import OurSpace from "./our-space";
import { OUR_SPACE_COOKIE, verifyOurSpaceSession } from "@/lib/our-space-auth";

export const metadata = {
  title: "Just Between Us",
  description: "A private letter, shared with care.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function OurSpacePage() {
  const cookieStore = await cookies();
  const unlocked = verifyOurSpaceSession(cookieStore.get(OUR_SPACE_COOKIE)?.value);
  return <OurSpace initiallyUnlocked={unlocked} />;
}
