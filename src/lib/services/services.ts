// Sample menu. Replace these records with studio pricing and inclusions before launch.
export interface Service {
  id: string;
  number: string;
  name: string;
  image: string;
  alt: string;
  duration: string;
  price: number;
  description: string;
  includes: string[];
}

export const services = [
  {
    id: "haircut", number: "01", name: "Haircut",
    image: "/images/services/trimmer.png", alt: "Orange FORME precision trimmer",
    duration: "45 min", price: 799,
    description: "A precision cut shaped around your features, texture and everyday routine.",
    includes: ["Style consultation", "Wash and precision cut", "Blow-dry and styling advice"],
  },
  {
    id: "beard-sculpt", number: "02", name: "Beard Sculpt",
    image: "/images/services/beard-comb.png", alt: "Polished wooden FORME beard comb",
    duration: "30 min", price: 499,
    description: "Clean contours and a balanced shape, finished with nourishing beard oil.",
    includes: ["Length and shape consultation", "Beard trim and line-up", "Beard oil finish"],
  },
  {
    id: "hot-shave", number: "03", name: "Hot Shave",
    image: "/images/services/razor.png", alt: "Open steel straight razor with a wooden handle",
    duration: "35 min", price: 599,
    description: "Warm towels, rich lather and a traditional straight-razor finish.",
    includes: ["Warm towel preparation", "Lather and straight-razor shave", "Cooling towel and balm"],
  },
  {
    id: "hair-colour", number: "04", name: "Hair Colour",
    image: "/images/services/colour-bowl.png", alt: "Copper FORME colour bowl and tint brush",
    duration: "90 min", price: 1999,
    description: "Personalised colour designed to complement your natural tone and style.",
    includes: ["Shade consultation", "Custom colour application", "Conditioning rinse and finish"],
  },
  {
    id: "hair-spa", number: "05", name: "Hair Spa",
    image: "/images/services/shampoo.png", alt: "Amber FORME Hair Spa shampoo pump",
    duration: "60 min", price: 1499,
    description: "A restorative ritual for the scalp and hair, finished with a relaxing massage.",
    includes: ["Scalp and hair consultation", "Cleansing wash and conditioning mask", "Relaxing scalp massage"],
  },
  {
    id: "facial", number: "06", name: "Facial",
    image: "/images/services/serum.png", alt: "Golden facial serum with glass dropper",
    duration: "50 min", price: 1299,
    description: "A tailored cleansing and hydration ritual for refreshed, comfortable skin.",
    includes: ["Skin consultation and cleanse", "Hydrating mask", "Serum and moisturiser"],
  },
  {
    id: "womens-styling", number: "07", name: "Women's Styling",
    image: "/images/services/hair-dryer.png", alt: "Burnished orange FORME hair dryer",
    duration: "60 min", price: 1799,
    description: "Beautiful movement, considered texture and a finish made for your occasion.",
    includes: ["Style consultation", "Wash and blow-dry", "Texture and finishing touches"],
  },
] as const satisfies readonly Service[];

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
});
export const priceFrom = (price: number) => "From " + rupees.format(price);
export const webp = (image: string) => image.replace(/\.png$/, ".webp");
