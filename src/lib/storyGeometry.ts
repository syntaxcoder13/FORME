// Coordinates are measured on the transparent 1254px portrait, including padding.
const pivotX = 1012 / 1254;
const pivotY = 492 / 1254;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function createStoryGeometry(stage: HTMLElement, mobile: boolean) {
  const find = (selector: string) => stage.querySelector<HTMLElement>(selector)!;
  const hero = find(".hero");
  const portrait = find(".portrait");
  const camera = find(".portrait-camera");
  const craft = find(".precision");
  const tool = find(".scissors");
  const incision = find(".incision");
  const intro = find(".transformation");
  const sweep = find(".chrome-sweep");
  const upper = find(".paper-upper");
  const lower = find(".paper-lower");
  const motion = {
    push: 0, zoom: 0, wipe: 0, turn: 0, pose: 0, align: 0,
    snip: 0, trace: 0, split: 0, exit: 0,
  };

  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const size = parseFloat(getComputedStyle(portrait).width);
    const x = portrait.offsetLeft + size * pivotX;
    const y = portrait.offsetTop + size * pivotY;
    const closeUp = Math.min(1.94 * h, 3.95 * w);
    const rise = (mobile ? .24 : .38) * h;
    const angle = -Math.atan2(rise, w) * 180 / Math.PI;
    const length = tool.offsetWidth;
    const wide = Math.max(0, Math.min(1, (w / h - 1.6) / .59));
    const opening = mobile ? 12 : 12 - 4 * wide;
    const lift = mobile ? 0 : h * (.045 + wide * .023);
    const poseAngle = mobile ? -38 : -Math.min(29, Math.atan2((.64 - .13 * wide) * h, w) * 180 / Math.PI);
    const edge = Math.hypot(w, rise);
    const band = Math.min(.78 * h, 1.04 * w);
    const slant = Math.tan(12 * Math.PI / 180) * h / 2;
    sweep.style.width = band + "px";
    sweep.style.marginLeft = -band / 2 + "px";
    camera.style.transformOrigin = `${pivotX * 100}% ${pivotY * 100}%`;
    // The paper extends 15% beyond each edge to cover the rotated corners.
    stage.style.setProperty("--rise", rise * .65 + "px");
    return { w, h, x, y, size, closeUp, rise, angle, poseAngle, length, edge, opening, lift, band, slant };
  }

  let bounds = measure();

  function draw(progress: number) {
    const { w, h, x, y, size, closeUp, rise, angle, poseAngle, length, edge, lift, band, slant } = bounds;
    const { push, zoom, wipe, turn, pose, align, snip, trace, split, exit } = motion;
    const showHero = progress < 34;
    hero.style.visibility = showHero ? "visible" : "hidden";
    if (hero.inert !== (progress > 11)) hero.inert = progress > 11;
    craft.style.visibility = progress >= 29 && progress < 96 ? "visible" : "hidden";
    intro.style.visibility = progress >= 72 ? "visible" : "hidden";
    stage.toggleAttribute("data-split", split > 0);
    const swapping = wipe > 0 && wipe < 1;
    sweep.style.display = swapping ? "block" : "none";

    if (showHero) {
      // Scale around the original screw and bring it exactly to screen center.
      const scale = mix(1 + .12 * push, closeUp / size, zoom);
      const dx = (w / 2 - x) * zoom;
      const dy = (h / 2 - y) * zoom;
      camera.style.transform = progress === 0 ? "" : `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
      // Track the center of the passing chrome, keeping the seam hidden.
      const pass = (wipe - .5) * (w + band * 1.05 + 2 * slant);
      const top = w / 2 + pass - slant;
      const bottom = w / 2 + pass + slant;
      sweep.style.transform = `translate3d(${pass}px,0,0) rotate(-12deg)`;
      hero.style.clipPath = swapping
        ? `polygon(${top}px 0,100% 0,100% 100%,${bottom}px 100%)`
        : "";
    }

    if (progress < 29 || progress >= 96) return;
    // The blade tip is 1100px from the pivot in the 2172px source.
    const matchScale = (closeUp * 224 / 1254) / (length * 1100 / 2172);
    const toolScale = mix(matchScale, 1, turn);
    const rotation = mix(mix(-89, poseAngle - 4 + 4 * pose, turn), angle, align) + 13 * exit;
    const startX = mobile ? -.012 : -.02;
    const travel = startX * pose + (mobile ? .047 : .11) * snip + 1.05 * exit;
    const toolY = -travel * rise - lift * turn * (1 - align);
    tool.style.transform = `translate3d(${travel * w}px,${toolY}px,0) rotate(${rotation}deg) scale(${toolScale})`;

    // Both the contact line and the paper use the same screen-space slope.
    const start = startX - .5 * trace ** 3;
    const end = startX + .54 * trace;
    incision.style.transform = `translate(${start * w}px,${-start * rise}px) rotate(${angle}deg) scaleX(${(end - start) * edge / w})`;
    const offset = split * (h * .58 + rise / 2);
    const drift = split * w * .06;
    upper.style.transform = `translate3d(${drift}px,${-offset}px,0) rotate(${split * 3}deg)`;
    lower.style.transform = `translate3d(${-drift}px,${offset}px,0) rotate(${-split * 3}deg)`;
  }

  return {
    motion, draw,
    opening() { return bounds.opening + "deg"; },
    fallDistance() { return bounds.h * .85; },
    refresh() { bounds = measure(); },
    clear() {
      hero.inert = false;
      hero.style.removeProperty("visibility");
      hero.style.removeProperty("clip-path");
      stage.removeAttribute("data-split");
      stage.style.removeProperty("--rise");
      for (const node of [camera, craft, tool, incision, intro, upper, lower, sweep]) {
        node.removeAttribute("style");
      }
    },
  };
}
