export const PARTNER_EVENT = "taxiscanner:open-partner";

export function openPartnerModal() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PARTNER_EVENT));
}
