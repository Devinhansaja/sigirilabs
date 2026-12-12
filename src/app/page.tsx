import type { Metadata } from "next";
import { HomeExperience } from "@/components/HomeExperience";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** The homepage is the primary immersive cinematic experience. */
export default function HomePage() {
  return <HomeExperience />;
}
