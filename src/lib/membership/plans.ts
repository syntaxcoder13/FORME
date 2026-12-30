export type PlanId = "essential" | "signature" | "prive";
export type Billing = "monthly" | "annually";
export type Selection = { planId: PlanId; billingInterval: Billing };
export type Checkout = (selection: Selection) => void;

export interface Plan {
  id: PlanId;
  name: string;
  image: string;
  monthly: number;
  benefits: readonly string[];
  material: string;
  // Left, top, width and height of the physical face at 50% alpha.
  bounds: [number, number, number, number];
}

export const plans: Record<PlanId, Plan> = {
  essential: {
    id: "essential", name: "Essential", monthly: 999,
    image: "/images/membership/essential.png", material: "ivory ceramic",
    bounds: [100,96,1382,803],
    benefits: ["1 Signature Haircut","1 Beard Sculpt","5% Product Discount","Member-only Offers"],
  },
  signature: {
    id: "signature", name: "Signature", monthly: 1999,
    image: "/images/membership/signature.png", material: "brushed orange metal",
    bounds: [94,96,1392,804],
    benefits: ["2 Signature Haircuts","2 Beard Sculpt Sessions","1 Hair Spa","10% Product Discount","Priority Booking"],
  },
  prive: {
    id: "prive", name: "Privé", monthly: 3499,
    image: "/images/membership/prive.png", material: "black titanium with gold details",
    bounds: [94,96,1394,805],
    benefits: ["3 Signature Haircuts","3 Beard Sculpt Sessions","1 Hair Spa","1 Facial","15% Product Discount","Priority Booking","Dedicated Stylist Preference"],
  },
};
export const tiers = Object.values(plans);
export const featured: PlanId = "signature";
export const billing = { monthly: "Monthly", annually: "Annually" };
export const clubCopy = {
  chapter: "07 / MEMBERSHIP", title: "The Inner", italic: "Circle.",
  line: "A little more than a haircut.",
  description: "Regular rituals. Exclusive privileges. A place that's always yours.",
  recommended: "OUR PICK", benefits: "Included each month", action: "Join the club",
  summary: "Your membership", preview: "Demo pricing", unavailable: "Checkout is not connected. No payment will be taken.",
  change: "Change plan", continue: "Continue",
};
export const artwork = {width:1581, height:995};
