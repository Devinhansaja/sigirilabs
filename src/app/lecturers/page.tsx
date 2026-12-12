import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { LecturerShowcase } from "@/components/business/LecturerShowcase";
import { stills } from "@/config/assets";

export const metadata: Metadata = {
  title: "Lecturers",
  description: "Meet the educators and practitioners who guide learners at SIGIRI LABS.",
  alternates: { canonical: "/lecturers" },
};

export default function LecturersPage() {
  return (
    <>
      <PageHero
        eyebrow="Lecturers"
        title={
          <>
            Learn from people who <em className="text-maroon">guide</em>.
          </>
        }
        intro={<p>Every great tradition of learning begins with a teacher. Meet the people who will guide your journey.</p>}
        image={stills.classroom}
      />
      <section className="py-20" aria-label="Lecturer profiles">
        <LecturerShowcase headingLevel="h2" />
      </section>
    </>
  );
}
