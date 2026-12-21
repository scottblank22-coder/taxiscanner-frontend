export const CONTACT_EVENT = "taxiscanner:open-contact";

export const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597595433016",
  },
  {
    label: "X",
    href: "https://x.com/Taxiscanner",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/taxi.scanner/",
  },
] as const;

export function openContactModal() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONTACT_EVENT));
}

export function isContactLink(label: string) {
  return label.trim().toLowerCase() === "contact";
}
