import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/layout/LegalPlaceholder";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" }, robots: { index: false } };

export default function PrivacyPage() {
  return <LegalPlaceholder title="Privacy Policy" />;
}
