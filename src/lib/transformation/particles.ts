import type { Surface } from "./imageRegistration";
import { clamp } from "./stages";

// [start x, start y, start time, direction]. The first eight remain on phones.
const clippings = [
  [408, 747, 24, -1], [301, 552, 26, -1], [232, 392, 28, -1],
  [402, 619, 39, -1], [338, 542, 41, -1], [528, 453, 43, 1],
  [423, 625, 55, -1], [337, 528, 57, -1],
  [348, 699, 25, 1], [440, 776, 24.5, -1], [249, 506, 27, -1],
  [297, 302, 29, -1], [808, 250, 32, 1], [467, 682, 39.4, -1],
  [386, 547, 40, -1], [310, 474, 42, -1], [586, 447, 43.7, -1],
  [441, 643, 54, -1], [374, 545, 56, -1], [525, 393, 59, -1],
];

export function drawClippings(ctx: Surface, percent: number, mobile: boolean) {
  if (percent < 24 || percent > 69) return;
  ctx.save();
  ctx.strokeStyle = "#241209";
  ctx.lineCap = "round";
  for (let i = 0; i < (mobile ? 8 : clippings.length); i++) {
    const [x, y, start, direction] = clippings[i];
    const t = clamp((percent - start) / (7 + i % 4));
    if (t <= 0 || t >= 1) continue;
    const width = (16 + (i * 7) % 27) * (start > 53 ? .65 : 1);
    ctx.save();
    ctx.globalAlpha = Math.min(.84, t * 9, (1 - t) * 3);
    ctx.lineWidth = 1.75 + (i % 3) * .65;
    ctx.translate(x + direction * (96 + i % 5 * 24) * t, y + 40 * t + 495 * t * t);
    ctx.rotate(i * 2.6 + direction * t * (3 + i % 4));
    ctx.beginPath();
    ctx.moveTo(-width / 2, 0);
    ctx.quadraticCurveTo(0, 5 + i % 7, width / 2, -2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
