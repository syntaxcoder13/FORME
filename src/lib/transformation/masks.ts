import { artSize, type Surface } from "./imageRegistration";
import { clamp, smooth } from "./stages";

function feather(gradient: CanvasGradient) {
  gradient.addColorStop(0, "#000");
  gradient.addColorStop(.5, "rgba(0,0,0,.5)");
  gradient.addColorStop(1, "transparent");
  return gradient;
}

// Each sweep is expressed in the artwork's coordinate system. The curved
// wave begins at the nape and travels up around the ear. The last pass
// sweeps from the forelock back to the crown.
function reveal(ctx: Surface, cut: number, t: number) {
  if (cut === 3) {
    const front = 1070 - 1080 * t;
    return feather(ctx.createLinearGradient(front + 72, 160, front - 72, 192));
  }
  if (cut === 4) {
    const front = 100 - 180 + 1320 * t;
    return feather(ctx.createLinearGradient(front - 86, 510, front + 86, 466));
  }
  const x = [308, 458, 523][cut];
  const y = [833, 855, 801][cut];
  const radius = [1090, 985, 926][cut] * t;
  return feather(ctx.createRadialGradient(x, y, Math.max(0, radius - 125), x, y, radius + 1));
}

export function wipe(
  ctx: Surface, incoming: Surface, source: HTMLCanvasElement,
  target: HTMLCanvasElement, cut: number, value: number,
) {
  const t = smooth(clamp((value - .035) / .93));
  ctx.clearRect(0, 0, artSize, artSize);
  ctx.drawImage(t === 1 ? target : source, 0, 0, artSize, artSize);
  if (t === 0 || t === 1) return;

  const mask = reveal(ctx, cut, t);
  incoming.globalCompositeOperation = "copy";
  incoming.drawImage(target, 0, 0, artSize, artSize);
  incoming.globalCompositeOperation = "destination-in";
  incoming.fillStyle = mask;
  incoming.fillRect(0, 0, artSize, artSize);
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, artSize, artSize);
  ctx.globalCompositeOperation = "lighter";
  ctx.drawImage(incoming.canvas, 0, 0, artSize, artSize);
  ctx.globalCompositeOperation = "source-over";
}

export function gloss(ctx: Surface, t: number) {
  if (t <= 0 || t >= 1) return;
  const x = 100 + 995 * t;
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.clip(new Path2D("M230 0H940V266L809 314Q739 213 597 303Q486 347 284 378Z"));
  const glint = ctx.createLinearGradient(x - 138, 160, x + 80, 257);
  glint.addColorStop(0, "transparent");
  glint.addColorStop(.52, "rgba(255,206,138,.23)");
  glint.addColorStop(1, "transparent");
  ctx.fillStyle = glint;
  ctx.fillRect(210, 0, 730, 390);
  ctx.restore();
}
