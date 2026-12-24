export const CAREERS_EVENT = "taxiscanner:open-careers";

export function openCareersModal() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CAREERS_EVENT));
}
