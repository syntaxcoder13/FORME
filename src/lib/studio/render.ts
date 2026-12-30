import { gsap } from "@/lib/gsap";
import { scenes } from "./studioConfig";

const clamp = gsap.utils.clamp(0, 1);
const smooth = gsap.parseEase("power1.inOut");
const progress = (p: number, start: number, end: number) => clamp((p - start) / (end - start));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;

// Equal horizontal and vertical radii keep the crown circular at every size.
function arch(width: number, height: number, t: number, doorway = false) {
  if (t >= 1) return "none";
  const portrait = width <= height;
  const w = mix(doorway ? .17 : portrait ? .74 : .335, 1.014, t) * width;
  const h = mix(doorway ? .61 : portrait ? .51 : .605, 1.014, t) * height;
  const x = mix(doorway ? .22 : .5, .5, t) * width;
  const y = mix(doorway ? .34 : portrait ? .565 : .5, .5, t) * height;
  const radius = Math.min(w / 2, h * .76) * (1 - smooth(progress(t, .45, 1)));
  return `inset(${y-h/2}px ${width-x-w/2}px ${height-y-h/2}px ${x-w/2}px round ${radius}px ${radius}px 0 0)`;
}

export function studioRenderer(stage: HTMLElement) {
  const layers = Array.from(stage.querySelectorAll<HTMLElement>(".studio-scene"), el => ({
    el, frame: el.querySelector<HTMLElement>(".studio-frame")!,
    camera: el.querySelector<HTMLElement>(".studio-camera")!,
    caption: el.querySelector<HTMLElement>(".studio-caption"),
    lines: Array.from(el.querySelectorAll<HTMLElement>(".studio-line > *")),
    image: el.querySelector<HTMLImageElement>("img")!,
  }));
  const nav = stage.querySelector<HTMLElement>(".studio-progress")!;
  const buttons = Array.from(nav.querySelectorAll("button"));
  const finale = stage.querySelector<HTMLElement>(".studio-finale")!;
  const intro = stage.querySelector<HTMLElement>(".studio-intro")!;
  let w = 0, h = 0;
  let last = -1;

  function measure() {
    w = stage.clientWidth;
    h = stage.clientHeight;
  }
  measure();

  function camera(i: number, p: number, opening: number) {
    const scene = scenes[i];
    const { frame, camera } = layers[i];
    const t = smooth(progress(p, scene.start, scene.end - .8));
    const scale = i === 0 && p < 12
      ? mix(w <= h ? .78 : .68, 1.02, opening)
      : mix(scene.scale[0], scene.scale[1], t);
    const pan = scene.pan * t;
    camera.style.transform = `translate3d(${pan}%,0,0) scale(${scale})`;
    if (i === 4 && w <= h) {
      frame.style.height = mix(100, 51, smooth(progress(p, 76, 87))) + "%";
    } else frame.style.removeProperty("height");
  }

  function draw(p: number) {
    const opening = smooth(progress(p, 3, 12));
    const current = scenes.findLastIndex(scene => p >= scene.start);
    const index = Math.max(0, current);
    const start = scenes[index].start;
    const cut = index === 0 ? 1 : smooth(progress(p, start, start + 3.1));
    // Keep the last decoded view underneath a pending or failed image.
    const ready = (i: number) => layers[i].image.dataset.decoded === "true";
    let top = index;
    while (top > 0 && !ready(top)) top--;
    let under = top - 1;
    while (under >= 0 && !ready(under)) under--;
    const blending = top === index && under >= 0 && cut < 1;
    const active = blending && cut < .5 ? under : top;
    const wash = scenes[top].transition === "doorway";
    const booking = p >= 86;
    const changed = last !== active;
    if (changed) {
      last = active;
      stage.dataset.scene = scenes[active].id;
      buttons.forEach((btn, i) => {
        if (i === active) btn.setAttribute("aria-current", "step");
        else btn.removeAttribute("aria-current");
      });
    }

    layers.forEach(({ el, caption, lines }, i) => {
      const show = i === top || (blending && i === under);
      if (el.hidden !== !show) el.hidden = !show;
      if (changed) el.setAttribute("aria-hidden", String(i !== active));
      if (!show) return;
      camera(i, p, opening);
      el.style.zIndex = blending && ((i === top) !== wash) ? "2" : "1";
      let mask = "none";
      if (i === 0 && opening < 1) mask = arch(w, h, opening);
      if (blending && i === top && !wash) {
        const transition = scenes[top].transition;
        // Enter from the left counter. The wipe passes the old wall sign
        // before it reaches the sign farther to the right in reception.
        if (transition === "left") mask = `inset(0 ${100 * (1-cut)}% 0 0)`;
        if (transition === "mirror") mask = `circle(${Math.hypot(w * .82, h * .72) * cut}px at 79% 32%)`;
        if (transition === "chair") mask = `inset(0 0 0 ${100 * (1-cut)}%)`;
      }
      if (blending && wash && i === under) mask = arch(w, h, 1 - cut, true);
      el.style.clipPath = mask;
      el.style.opacity = String(!blending ? 1 : wash && i === under ? 1 - progress(cut,.84,1)
        : !wash && i === top ? progress(cut,0,.14) : 1);
      if (!caption) return;
      const scene = scenes[i];
      const enter = scene.start + (i === 0 ? 0 : 2.05);
      const exit = scene.end - 2;
      const incoming = progress(p, enter, enter + 1.85);
      const outgoing = progress(p, exit, exit + 1.85);
      caption.style.opacity = String(clamp(incoming * 2.5) * (1 - outgoing));
      lines.forEach((line, n) => {
        const a = smooth(clamp((incoming - n * .11) / .78));
        const b = smooth(clamp((outgoing - n * .07) / .86));
        line.style.transform = `translateY(${(1-a-b)*115}%)`;
      });
    });
    const reveal = progress(p, 12, 14) * (1 - progress(p, 69, 71));
    nav.style.opacity = String(reveal);
    nav.inert = reveal < .85;
    buttons.forEach((button, i) => {
      const scene = scenes[i];
      button.style.setProperty("--fill", String(progress(p, scene.start, scene.end)));
    });
    intro.setAttribute("aria-hidden", String(p >= 11));
    finale.inert = !booking || p < 94.5;
    finale.setAttribute("aria-hidden", String(!booking));
    stage.toggleAttribute("data-no-chair", booking && top !== 4);
  }
  function clear() {
    for (const { el, frame, camera, caption, lines } of layers) {
      el.hidden = false;
      el.removeAttribute("aria-hidden");
      for (const node of [el, frame, camera, caption, ...lines]) {
        if (node === el) {
          for (const key of ["opacity", "clip-path", "z-index"]) node.style.removeProperty(key);
        } else node?.removeAttribute("style");
      }
    }
    intro.removeAttribute("aria-hidden");
    finale.removeAttribute("aria-hidden");
    finale.inert = nav.inert = false;
    nav.style.removeProperty("opacity");
    delete stage.dataset.scene;
    stage.removeAttribute("data-no-chair");
  }
  return { measure, draw, clear };
}
