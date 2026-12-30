import { formatMinutes12h, SALON_TIMEZONE, WEEKLY_HOURS } from "@/lib/booking/businessHours";

export interface FooterNavItem {
  label: string;
  target: "studio" | "services" | "artists" | "membership" | "booking";
  href: string;
}

export interface StudioContactConfig {
  address?: string;
  phone?: string;
  email?: string;
  instagramUrl?: string;
  whatsappUrl?: string;
}

export interface LegalLink {
  label: string;
  href: string;
}

export const FOOTER_NAV: readonly FooterNavItem[] = [
  { label: "Studio", target: "studio", href: "#studio" },
  { label: "Services", target: "services", href: "#services" },
  { label: "Artists", target: "artists", href: "#artists" },
  { label: "Membership", target: "membership", href: "#membership" },
  { label: "Book an appointment", target: "booking", href: "#booking" },
] as const;

export const FOOTER_MESSAGES = [
  "Looking sharp!",
  "See you in the chair.",
  "Don't forget your next trim!",
  "Good hair. Great company.",
] as const;

// Populate only with verified studio contact details and real legal routes.
export const STUDIO_CONTACT: StudioContactConfig = {};
export const LEGAL_LINKS: readonly LegalLink[] = [];

// Native advance widths from public/fonts/Anton.ttf (2048-unit em, 1792-unit cap height).
export const FOOTER_GLYPHS = [
  { letter: "F", x: 0, width: 817 },
  { letter: "O", x: 817, width: 996 },
  { letter: "R", x: 1813, width: 976 },
  { letter: "M", x: 2789, width: 1528 },
  { letter: "E", x: 4317, width: 843 },
] as const;

export function getOpeningHoursSummary(): { schedule: string; timezone: string } {
  const first = WEEKLY_HOURS[1];
  const allMatch = Object.values(WEEKLY_HOURS).every(
    day => !day.closed && day.openMinutes === first.openMinutes && day.closeMinutes === first.closeMinutes,
  );
  const range = `${formatMinutes12h(first.openMinutes)} – ${formatMinutes12h(first.closeMinutes)}`;
  return {
    schedule: allMatch ? `Daily · ${range}` : `Mon–Sun · ${range}`,
    timezone: SALON_TIMEZONE === "Asia/Kolkata" ? "Asia/Kolkata (IST)" : SALON_TIMEZONE,
  };
}
