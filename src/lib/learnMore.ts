export const LEARN_MORE_EVENT = "taxiscanner:open-learn-more";

export function openLearnMore() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LEARN_MORE_EVENT));
}
