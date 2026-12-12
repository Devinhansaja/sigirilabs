/**
 * Scene progress indicator — the eight chapters of the homepage film.
 * `anchor` is the DOM id of the scroll anchor placed inside each scene.
 */
export const sceneChapters = [
  { id: "gateway", number: "01", label: "The Gateway" },
  { id: "discover", number: "02", label: "About Us" },
  { id: "identity", number: "03", label: "Who We Are" },
  { id: "advantage", number: "04", label: "Why SIGIRI LABS" },
  { id: "battle", number: "05", label: "Outplay the Competition" },
  { id: "innovation", number: "06", label: "Web Development" },
  { id: "services", number: "07", label: "Services" },
  { id: "contact", number: "08", label: "Contact" },
] as const;

export type SceneChapterId = (typeof sceneChapters)[number]["id"];
