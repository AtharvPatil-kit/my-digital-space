import OurSpace from "./our-space";

export const metadata = {
  title: "Just Between Us",
  description: "A private letter, shared with care.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function OurSpacePage() {
  // Deliberately do not reuse an earlier unlock cookie: every page visit asks for the code.
  return <OurSpace initiallyUnlocked={false} />;
}
