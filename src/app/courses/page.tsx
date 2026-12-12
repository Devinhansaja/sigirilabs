import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { CourseExplorer } from "@/components/business/CourseExplorer";
import { stills } from "@/config/assets";

export const metadata: Metadata = {
  title: "Courses",
  description: "Explore SIGIRI LABS learning paths across technology, creativity and practical skills. Search and filter by category and level.",
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  return (
    <>
      <PageHero
        eyebrow="SIGIRI LABS Academy"
        title={
          <>
            Ancient Wisdom.
            <br />
            <em className="text-forest">Future Skills.</em>
          </>
        }
        intro={<p>Learn, explore, and grow through meaningful education designed to connect knowledge with real-world possibilities.</p>}
        image={stills.classroom}
      />
      <section className="py-20" aria-label="Course explorer">
        <CourseExplorer headingLevel="h2" />
      </section>
    </>
  );
}
