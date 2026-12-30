import { gsap } from "@/lib/gsap";
import { artists, cuts } from "./artists";

const clamp = gsap.utils.clamp(0, 1);
const ease = gsap.parseEase("power1.inOut");
const letteringEase = gsap.parseEase("sine.inOut");

// The very same pair of poses is sampled in reverse on upward scroll.
export function createArtistRenderer(stage: HTMLElement, select: (index: number) => void) {
  const panels = Array.from(stage.querySelectorAll<HTMLElement>(".artist-panel"), panel => ({
    panel,
    portrait: panel.querySelector<HTMLElement>(".artist-slide")!,
    name: panel.querySelector<HTMLElement>(".artist-type")!,
    lines: Array.from(panel.querySelectorAll<HTMLElement>(".artist-mask > *")),
  }));
  const marker = stage.querySelector<HTMLElement>(".artist-selector i")!;
  const booking = stage.querySelector<HTMLElement>(".artist-booking")!;
  let active = -1;
  let last = -1;

  function pose(index: number, offset: number, lettering: number, roll: number) {
    const { portrait, name, lines } = panels[index];
    // The portrait and its name travel on opposite planes.
    const magnitude = Math.abs(offset);
    const scale = 1 + (offset < 0 ? .06 : .04) * offset;
    const travel = offset * (54 + 29 * magnitude);
    portrait.style.transform = `translate3d(${travel}vw,0,0) rotate(${offset * 4}deg) scale(${scale})`;
    if (magnitude > .02) {
      const edge = clamp((magnitude - .15) * 1.1) * 100;
      portrait.style.clipPath = offset < 0
        ? `inset(0 ${edge * .45}% 0 0)`
        : `inset(0 0 0 ${edge * .45}%)`;
    } else {
      portrait.style.removeProperty("clip-path");
    }

    // Opposite horizontal travel paired with a clean directional mask so the
    // outgoing and incoming titles never muddle over one another.
    const typeAmount = Math.abs(lettering);
    name.style.transform = `translate3d(${-lettering * 58}vw,0,0)`;
    if (typeAmount > .005) {
      const wipe = clamp(typeAmount * 1.35) * 100;
      name.style.clipPath = lettering < 0
        ? `inset(0 0 0 ${wipe}%)`
        : `inset(0 ${wipe}% 0 0)`;
    } else {
      name.style.removeProperty("clip-path");
    }

    lines.forEach((line, i) => {
      const delay = Math.min(i, 7) * .027;
      const amount = ease(clamp((Math.abs(roll) - delay) / .8));
      line.style.transform = "translateY(" + Math.sign(roll) * amount * 119 + "%)";
    });
  }

  function pair(from: number, to: number, fraction: number) {
    const f = clamp(fraction);
    const next = f < .5 ? from : to;
    if (next !== active) {
      active = next;
      select(active);
      panels.forEach(({ panel }, i) => panel.setAttribute("aria-hidden", String(i !== active)));
    }
    panels.forEach(({ panel }, i) => {
      const show = (i === from && f < 1) || (i === to && f > 0);
      panel.style.visibility = show ? "inherit" : "hidden";
    });
    const dir = from > to ? -1 : 1;
    const t = ease(f);
    const type = letteringEase(f);
    if (f < 1) pose(from, -dir * t, -dir * type, -dir * clamp(f * 4.8));
    if (f > 0) pose(to, dir * (1 - t), dir * (1 - type), dir * clamp((1 - f) * 4.8));
    const a = artists[from], b = artists[to];
    stage.style.backgroundColor = gsap.utils.interpolate(a.background, b.background, t);
    stage.style.setProperty("--paper", stage.style.backgroundColor);
    stage.style.color = gsap.utils.interpolate(a.ink, b.ink, t);
    stage.style.setProperty("--accent", gsap.utils.interpolate(a.display, b.display, t));
    marker.style.left = (from + (to - from) * t) * 25 + "%";
    const lift = Math.sin(Math.PI * t);
    marker.style.transform = `translateY(${lift * .85}em) scale(${1 - .58 * lift})`;
    marker.style.opacity = String(1 - .78 * lift);
    const reveal = ease(clamp(Math.min(f, 1 - f) * 7));
    booking.style.clipPath = `inset(0 0 ${reveal * 100}% 0)`;
    if (reveal === 0) booking.style.removeProperty("clip-path");
    booking.inert = reveal > .4;
  }

  function draw(percent: number) {
    let position = 0;
    for (const cut of cuts) position += clamp((percent - cut) / 6);
    if (position === last) return;
    last = position;
    const from = Math.floor(position);
    pair(from, Math.min(from + 1, artists.length - 1), position - from);
  }

  return { draw, pair };
}
