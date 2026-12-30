export const stages = [
  { file: "01-before", title: "The Original.", copy: "Every change starts somewhere." },
  { file: "02-trim", title: "The First Trim.", copy: "Removing the excess." },
  { file: "03-taper", title: "Taking Shape.", copy: "A little sharper. A little closer." },
  { file: "04-fade", title: "The Fade.", copy: "Precision down to the last detail." },
  { file: "05-final", title: "The Final Form.", copy: "Made to feel like you." },
] as const;

export const booking = { title: "The Modern Quiff.", copy: "Low skin fade. Textured finish." };

export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

// The four cuts finish at 37, 52, 67 and 82 percent.
export const stagePosition = (percent: number) => 4 * clamp((percent - 22) / 60);
