export interface StudioScene {
  id: string;
  path: string;
  alt: string;
  title: string;
  description: string;
  start: number;
  end: number;
  stop: number;
  transition: "arch" | "left" | "mirror" | "doorway" | "chair";
  desktop: [number, number];
  mobile: [number, number];
  scale: [number, number];
  pan: number;
}

// Percentages are in the walkthrough itself, after the handoff from Artists.
// Focal points control both the crop and the origin of the small camera push.
export const scenes = [
  {
    id: "entrance", path: "/images/studio/entrance.png",
    alt: "Open walnut doors frame an olive tree, orange chairs and the FORME sign at the end of the sunlit aisle.",
    title: "Welcome to FORME.", description: "A little pause from the world outside.",
    start: 12, end: 26, stop: 20, transition: "arch",
    desktop: [50, 44], mobile: [50, 44], scale: [1.02, 1.145], pan: 0,
  },
  {
    id: "reception", path: "/images/studio/reception.png",
    alt: "A brass lamp, amber bottles and an orange appointment book on the marble reception counter.",
    title: "A warm welcome.", description: "From your first hello to the finishing touch.",
    start: 26, end: 41, stop: 35, transition: "left",
    desktop: [34, 60], mobile: [21, 58], scale: [1.04, 1.125], pan: 1.8,
  },
  {
    id: "styling-area", path: "/images/studio/styling-area.png",
    alt: "Orange leather barber chairs beside a walnut counter and a row of illuminated round mirrors.",
    title: "Where the craft happens.", description: "Every detail has its place.",
    start: 41, end: 56, stop: 50, transition: "mirror",
    desktop: [56, 73], mobile: [48, 66], scale: [1.02, 1.095], pan: -.55,
  },
  {
    id: "wash-area", path: "/images/studio/wash-area.png",
    alt: "Cream wash basins above reclining leather chairs, with the styling room visible through an arch.",
    title: "A moment to unwind.", description: "Slow down. We've got the rest.",
    start: 56, end: 71, stop: 65, transition: "doorway",
    desktop: [69, 53], mobile: [82, 53], scale: [1.04, 1.10], pan: -1.35,
  },
  {
    id: "chair-closeup", path: "/images/studio/chair-closeup.png",
    alt: "A single orange barber chair with a polished chrome pedestal beside a sunlit plaster wall.",
    title: "Take a seat.", description: "Your moment awaits.",
    start: 71, end: 86, stop: 97, transition: "chair",
    desktop: [53, 54], mobile: [80, 53], scale: [1.075, 1], pan: 0,
  },
] as const satisfies readonly StudioScene[];

export const studioCopy = {
  label: "06 / THE STUDIO", intro: ["Behind", "the doors."],
  cue: "Scroll to enter", booking: "Book an appointment", pending: "Online booking coming soon",
};
export const sceneNumber = (i: number) => String(i + 1).padStart(2, "0") + " / 05";
export const handoff = 10;
export const studioDistance = (width: number) => width < 650 ? 2.2 : width < 1100 ? 3 : 4;
