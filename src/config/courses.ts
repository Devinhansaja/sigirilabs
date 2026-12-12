/**
 * Course catalogue.
 *
 * ⚠ DEMO DATA. The categories come from the proposed learning areas; the
 * individual courses are illustrative examples of how the explorer and course
 * detail pages work. They are NOT confirmed offerings. No fees, accreditation
 * or outcomes have been invented — fields that need confirmed information are
 * left `null` and render as "To be confirmed". Replace with real data and set
 * `isDemo: false` before launch (structured data is only emitted for non-demo
 * courses).
 */
export type CourseLevel = "Beginner" | "Intermediate" | "Advanced" | "All levels";
export type Delivery = "On campus" | "Online" | "Hybrid";

export type Course = {
  slug: string;
  isDemo: boolean;
  name: string;
  category: CourseCategory;
  image: string; // under /public
  imageAlt: string;
  summary: string;
  overview: string[];
  duration: string | null;
  schedule: string | null;
  level: CourseLevel;
  delivery: Delivery | null;
  fee: string | null;
  lecturer: string | null; // lecturer slug
  outcomes: string[];
  curriculum: { title: string; topics: string[] }[];
  requirements: string[];
  enrollment: string[];
  faq: { q: string; a: string }[];
};

export const courseCategories = [
  "Artificial Intelligence",
  "Software Development",
  "Web Technologies",
  "Digital Innovation",
  "Creative Technologies",
  "Practical Skills",
] as const;
export type CourseCategory = (typeof courseCategories)[number];

const standardEnrollment = [
  "Submit an inquiry through the contact form or WhatsApp.",
  "Our team will contact you to confirm intake dates, fees and eligibility.",
  "Complete registration with the details provided by the team.",
];

const standardFaq = [
  {
    q: "Is this course currently open for enrollment?",
    a: "This is a sample listing. Please send an inquiry and the team will confirm current availability, dates and fees.",
  },
  {
    q: "Do I need prior experience?",
    a: "Requirements are listed above. If you are unsure, contact the team and they will help you choose a suitable starting point.",
  },
];

export const courses: Course[] = [
  {
    slug: "foundations-of-artificial-intelligence",
    isDemo: true,
    name: "Foundations of Artificial Intelligence",
    category: "Artificial Intelligence",
    image: "/images/6-800.webp",
    imageAlt: "Illustration of an ancient Sri Lankan king working on a laptop, seated on a stone throne",
    summary: "Understand how modern AI systems work, where they help, and how to use them responsibly.",
    overview: [
      "An introduction to the ideas behind artificial intelligence and machine learning, explored through practical examples rather than heavy mathematics.",
      "Learners finish with a clear mental model of what AI tools can and cannot do, and how to apply them thoughtfully in study and work.",
    ],
    duration: null,
    schedule: null,
    level: "Beginner",
    delivery: null,
    fee: null,
    lecturer: "demo-lecturer-ai",
    outcomes: [
      "Explain core AI and machine learning concepts in plain language",
      "Use AI assistants effectively and critically",
      "Recognise ethical and privacy considerations",
    ],
    curriculum: [
      { title: "What is AI?", topics: ["History and key ideas", "Types of AI systems"] },
      { title: "Learning from data", topics: ["Datasets", "Training and evaluation", "Bias"] },
      { title: "AI in practice", topics: ["Everyday AI tools", "Prompting", "Responsible use"] },
    ],
    requirements: ["Basic computer literacy", "A laptop or desktop computer"],
    enrollment: standardEnrollment,
    faq: standardFaq,
  },
  {
    slug: "software-development-essentials",
    isDemo: true,
    name: "Software Development Essentials",
    category: "Software Development",
    image: "/images/7-800.webp",
    imageAlt: "Illustration of an ancient teacher guiding students seated on a stone platform",
    summary: "Learn to think like a developer: programming fundamentals, problem solving and good habits.",
    overview: [
      "A structured start in programming that focuses on problem solving, readable code and the everyday tools developers use.",
    ],
    duration: null,
    schedule: null,
    level: "Beginner",
    delivery: null,
    fee: null,
    lecturer: "demo-lecturer-software",
    outcomes: ["Write and debug small programs", "Use version control", "Break problems into steps"],
    curriculum: [
      { title: "Programming fundamentals", topics: ["Variables and types", "Control flow", "Functions"] },
      { title: "Working like a developer", topics: ["Version control", "Debugging", "Testing basics"] },
      { title: "Project", topics: ["Plan, build and present a small application"] },
    ],
    requirements: ["Basic computer literacy"],
    enrollment: standardEnrollment,
    faq: standardFaq,
  },
  {
    slug: "modern-web-technologies",
    isDemo: true,
    name: "Modern Web Technologies",
    category: "Web Technologies",
    image: "/images/5-800.webp",
    imageAlt: "Miniature architectural model of the Sigiriya summit palace ruins",
    summary: "Build accessible, responsive websites with HTML, CSS and JavaScript.",
    overview: ["From the structure of a web page to interactive interfaces — building for real browsers and real people."],
    duration: null,
    schedule: null,
    level: "Intermediate",
    delivery: null,
    fee: null,
    lecturer: "demo-lecturer-web",
    outcomes: ["Build responsive layouts", "Add interactivity with JavaScript", "Apply accessibility basics"],
    curriculum: [
      { title: "Foundations", topics: ["Semantic HTML", "Modern CSS layout"] },
      { title: "Interactivity", topics: ["JavaScript essentials", "Working with APIs"] },
      { title: "Quality", topics: ["Accessibility", "Performance"] },
    ],
    requirements: ["Comfort using a computer", "Interest in design and building"],
    enrollment: standardEnrollment,
    faq: standardFaq,
  },
  {
    slug: "digital-innovation-lab",
    isDemo: true,
    name: "Digital Innovation Lab",
    category: "Digital Innovation",
    image: "/images/3-800.webp",
    imageAlt: "Sigiriya rock fortress rising above green forest",
    summary: "Turn ideas into digital products through research, prototyping and iteration.",
    overview: ["A project-led course on identifying real problems and shaping digital solutions for them."],
    duration: null,
    schedule: null,
    level: "All levels",
    delivery: null,
    fee: null,
    lecturer: "demo-lecturer-innovation",
    outcomes: ["Frame problems clearly", "Prototype and test ideas", "Present a concept with confidence"],
    curriculum: [
      { title: "Discover", topics: ["User research", "Problem framing"] },
      { title: "Design", topics: ["Sketching", "Prototyping"] },
      { title: "Deliver", topics: ["Testing", "Pitching"] },
    ],
    requirements: ["Curiosity and willingness to collaborate"],
    enrollment: standardEnrollment,
    faq: standardFaq,
  },
  {
    slug: "creative-technology-studio",
    isDemo: true,
    name: "Creative Technology Studio",
    category: "Creative Technologies",
    image: "/images/4-800.webp",
    imageAlt: "Sigiriya fresco of two maidens painted on a fragment of stone wall",
    summary: "Explore digital art, motion and interactive media inspired by heritage.",
    overview: ["Where art meets code: create visual and interactive work with modern creative tools."],
    duration: null,
    schedule: null,
    level: "All levels",
    delivery: null,
    fee: null,
    lecturer: "demo-lecturer-web",
    outcomes: ["Create digital visual work", "Understand motion principles", "Build a small interactive piece"],
    curriculum: [
      { title: "Visual foundations", topics: ["Composition", "Colour", "Typography"] },
      { title: "Motion", topics: ["Timing", "Easing", "Storytelling"] },
      { title: "Interactive media", topics: ["Creative coding basics"] },
    ],
    requirements: ["No prior experience required"],
    enrollment: standardEnrollment,
    faq: standardFaq,
  },
  {
    slug: "practical-digital-skills",
    isDemo: true,
    name: "Practical Digital Skills",
    category: "Practical Skills",
    image: "/images/8-800.webp",
    imageAlt: "Illustrated guide character wearing a headset and holding a palm-leaf scroll",
    summary: "Everyday digital confidence: productivity tools, online safety and communication.",
    overview: ["Practical, immediately useful skills for study, work and daily life."],
    duration: null,
    schedule: null,
    level: "Beginner",
    delivery: null,
    fee: null,
    lecturer: "demo-lecturer-innovation",
    outcomes: ["Use productivity tools confidently", "Stay safe online", "Communicate professionally"],
    curriculum: [
      { title: "Productivity", topics: ["Documents", "Spreadsheets", "Presentations"] },
      { title: "Online safety", topics: ["Passwords", "Privacy", "Scams"] },
      { title: "Communication", topics: ["Email", "Online meetings"] },
    ],
    requirements: ["None"],
    enrollment: standardEnrollment,
    faq: standardFaq,
  },
];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const TBC = "To be confirmed";
