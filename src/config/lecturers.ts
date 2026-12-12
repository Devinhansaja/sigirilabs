/**
 * Lecturer profiles.
 *
 * ⚠ DEMO DATA. These are clearly-labelled placeholder entries that show how the
 * showcase and profile pages work. No real names, photographs, credentials or
 * experience have been invented. Replace each entry with confirmed information
 * (and set `isDemo: false`) before launch.
 *
 * `photo`: path under /public, e.g. "/lecturers/jane-perera.webp". Leave null
 * to show the monogram placeholder.
 */
export type Lecturer = {
  slug: string;
  isDemo: boolean;
  name: string;
  title: string;
  photo: string | null;
  qualifications: string[];
  experience: string;
  expertise: string[];
  courses: string[]; // course slugs
  shortBio: string;
  biography: string[];
};

export const lecturers: Lecturer[] = [
  {
    slug: "demo-lecturer-ai",
    isDemo: true,
    name: "Demo Lecturer A",
    title: "Lecturer — Artificial Intelligence (placeholder)",
    photo: null,
    qualifications: ["Qualification to be confirmed"],
    experience: "Experience details to be confirmed",
    expertise: ["Artificial Intelligence", "Machine Learning", "Data Literacy"],
    courses: ["foundations-of-artificial-intelligence"],
    shortBio: "Placeholder profile showing how an AI lecturer will be presented.",
    biography: [
      "This is a demonstration profile. Replace it with the lecturer's confirmed biography, qualifications and professional experience.",
      "The expandable biography supports several paragraphs, so a full career narrative, research interests and teaching philosophy can be shared here.",
    ],
  },
  {
    slug: "demo-lecturer-software",
    isDemo: true,
    name: "Demo Lecturer B",
    title: "Lecturer — Software Development (placeholder)",
    photo: null,
    qualifications: ["Qualification to be confirmed"],
    experience: "Experience details to be confirmed",
    expertise: ["Software Engineering", "Programming Fundamentals", "Version Control"],
    courses: ["software-development-essentials"],
    shortBio: "Placeholder profile showing how a software development lecturer will be presented.",
    biography: [
      "This is a demonstration profile. Replace it with the lecturer's confirmed biography, qualifications and professional experience.",
    ],
  },
  {
    slug: "demo-lecturer-web",
    isDemo: true,
    name: "Demo Lecturer C",
    title: "Lecturer — Web Technologies (placeholder)",
    photo: null,
    qualifications: ["Qualification to be confirmed"],
    experience: "Experience details to be confirmed",
    expertise: ["Web Development", "User Interface Design", "Accessibility"],
    courses: ["modern-web-technologies", "creative-technology-studio"],
    shortBio: "Placeholder profile showing how a web technologies lecturer will be presented.",
    biography: [
      "This is a demonstration profile. Replace it with the lecturer's confirmed biography, qualifications and professional experience.",
    ],
  },
  {
    slug: "demo-lecturer-innovation",
    isDemo: true,
    name: "Demo Lecturer D",
    title: "Lecturer — Digital Innovation (placeholder)",
    photo: null,
    qualifications: ["Qualification to be confirmed"],
    experience: "Experience details to be confirmed",
    expertise: ["Digital Innovation", "Product Thinking", "Practical Skills"],
    courses: ["digital-innovation-lab", "practical-digital-skills"],
    shortBio: "Placeholder profile showing how a digital innovation lecturer will be presented.",
    biography: [
      "This is a demonstration profile. Replace it with the lecturer's confirmed biography, qualifications and professional experience.",
    ],
  },
];

export const getLecturer = (slug: string) => lecturers.find((l) => l.slug === slug);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
