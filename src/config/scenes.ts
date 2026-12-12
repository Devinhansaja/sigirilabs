/**
 * Scene progress indicator — the seven chapters of the homepage film.
 * `anchor` is the DOM id of the scroll anchor placed inside each scene.
 */
export const sceneChapters = [
  { id: "gateway", number: "01", label: "The Gateway" },
  { id: "discover", number: "02", label: "Discovery" },
  { id: "identity", number: "03", label: "Identity" },
  { id: "advantage", number: "04", label: "Our Advantage" },
  { id: "innovation", number: "05", label: "Innovation" },
  { id: "academy", number: "06", label: "Academy" },
  { id: "contact", number: "07", label: "Contact" },
] as const;

export type SceneChapterId = (typeof sceneChapters)[number]["id"];
