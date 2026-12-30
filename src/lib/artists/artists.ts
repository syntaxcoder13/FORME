export interface Artist {
  id: string;
  number: string;
  name: string;
  displayName: string;
  role: string;
  image: string;
  alt: string;
  background: string;
  display: string;
  ink: string;
  specialities: string[];
  biography: string;
  quote: string;
}

// Editable studio profiles. Portrait framing is kept separate from the copy.
export const artists = [
  {
    id: "marco", number: "01", name: "Marco", displayName: "MARCO",
    role: "Founder & Master Barber", image: "/images/artists/lead-barber.png",
    alt: "Marco with a curled moustache, arms folded over an orange apron",
    background: "#FFF6E9", display: "#E94713", ink: "#17120E",
    specialities: ["Classic Haircuts", "Beard Sculpting", "Traditional Hot Shave"],
    biography: "Marco brings old-school craftsmanship to modern grooming, with an eye for balance, detail and a cut that grows out beautifully.",
    quote: "Good hair changes your whole day.",
  },
  {
    id: "leo", number: "02", name: "Leo", displayName: "LEO",
    role: "Fade Specialist", image: "/images/artists/leo.png",
    alt: "Leo smiling, with a close fade and orange straps on a black apron",
    background: "#E5E2F4", display: "#503B8B", ink: "#211A32",
    specialities: ["Skin Fades", "Textured Crops", "Modern Styling"],
    biography: "Leo specialises in clean transitions, sharp contours and contemporary cuts with personality.",
    quote: "Every fade tells a story.",
  },
  {
    id: "sofia", number: "03", name: "Sofia", displayName: "SOFIA",
    role: "Colour & Styling Expert", image: "/images/artists/sofia.png",
    alt: "Sofia with wavy auburn hair and an orange comb in her apron",
    background: "#FBE0D1", display: "#9C3829", ink: "#351C18",
    specialities: ["Balayage", "Creative Colour", "Luxury Styling"],
    biography: "Sofia works with colour, movement and texture to create expressive looks that feel natural to the person wearing them.",
    quote: "Colour is a little bit of magic.",
  },
  {
    id: "noah", number: "04", name: "Noah", displayName: "NOAH",
    role: "Beard & Grooming Expert", image: "/images/artists/noah.png",
    alt: "Noah in round glasses and a green shirt, with a salt-and-pepper beard",
    background: "#DFE7D8", display: "#274D3C", ink: "#172B22",
    specialities: ["Beard Design", "Luxury Shaving", "Grooming Rituals"],
    biography: "Noah combines traditional shaving techniques with considered beard shaping and a calm, unhurried approach to grooming.",
    quote: "Take your time. Details matter.",
  },
] as const satisfies readonly Artist[];

export type ArtistChoice = {
  artistId: string;
  artistName: string;
  selectedServiceId?: string;
};
export const stops = [20, 43, 63, 85];
export const cuts = [30, 50, 70];

// Native advance widths measured from public/fonts/Anton.ttf (2048-unit em,
// 1792-unit cap viewBox). Tracking keeps shorter names editorial without
// distorting Anton's condensed letterforms.
export const displayMetrics = {
  marco: { viewBoxWidth: 5465, tracking: 60 },
  leo: { viewBoxWidth: 2653, tracking: 340 },
  sofia: { viewBoxWidth: 4216, tracking: 140 },
  noah: { viewBoxWidth: 4032, tracking: 210 },
} as const;

export const frames = {
  marco: { size: .985, shift: "-.8%", width: "95%" },
  leo:   { size: 1.015, shift: "1.5%", width: "86%" },
  sofia: { size: 1.01, shift: ".25%", width: "93%" },
  noah:  { size: 1, shift: ".5%", width: "92%" },
};
