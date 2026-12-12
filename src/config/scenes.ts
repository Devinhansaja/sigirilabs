/**
 * Scene progress indicator — the seven chapters of the homepage film.
 * `anchor` is the DOM id of the scroll anchor placed inside each scene.
 */
export const sceneChapters = [
  { id: "gateway", number: "01", label: "The Gateway" },
  { id: "discover", number: "02", label: "About Us" },
  { id: "identity", number: "03", label: "Who We Are" },
  { id: "advantage", number: "04", label: "Why SIGIRI LABS" },
  { id: "innovation", number: "05", label: "Web Development" },
  { id: "services", number: "06", label: "Services" },
  { id: "contact", number: "07", label: "Contact" },
] as const;

export type SceneChapterId = (typeof sceneChapters)[number]["id"];
