import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/layout/LegalPlaceholder";

export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" }, robots: { index: false } };

export default function TermsPage() {
  return <LegalPlaceholder title="Terms and Conditions" />;
}
