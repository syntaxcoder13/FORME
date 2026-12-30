export const artSize = 1254;
export type Surface = CanvasRenderingContext2D;

export function surface(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(size / artSize, size / artSize);
  return ctx;
}

// The inner ear stays at (552,539). Nose x varies from 882 to 886,
// chin x from 915 to 920, closed eyelid y from 408 to 406. Register
// about the ear, leaving the actual face and shoulders on the fixed plate.
const registration = [
  { scale: 1.012, x: -.4, y: -.3 },
  { scale: 1.008, x: -.4, y: 0 },
  { scale: 1.005, x: .1, y: 0 },
  { scale: 1.002, x: .2, y: 0 },
  { scale: 1, x: 0, y: 0 },
];

export function place(ctx: Surface, image: HTMLImageElement, index: number) {
  const { scale, x, y } = registration[index];
  const width = artSize * scale;
  ctx.drawImage(image, x + 552 * (1 - scale), y + 539 * (1 - scale), width, width);
}

export function hairMatte(size: number) {
  const ctx = surface(size);
  // Follow the forehead above the eyebrow, then skirt the cheek, neck
  // strip and headrest. Include the long loose curls behind the collar.
  const hair = new Path2D(
    "M0 0 H1254 V402 H873 Q819 399 807 370 L789 307 " +
    "Q699 298 649 367 Q637 391 658 438 L650 559 " +
    "Q601 578 586 636 L554 724 L515 783 L442 833 " +
    "L352 739 L275 690 H0 Z",
  );
  ctx.filter = `blur(${size * .005}px)`;
  ctx.fill(hair);
  return ctx.canvas;
}

// Precompose once on decode/resize. Complementary premultiplied layers
// keep transparent wisps and clear negative space in the shorter cuts.
export function registerFrames(images: (HTMLImageElement | null)[], size: number) {
  const base = images.findLastIndex(Boolean);
  if (base < 0) return [];
  const matte = hairMatte(size);
  const plate = surface(size);
  place(plate, images[base]!, base);
  plate.globalCompositeOperation = "destination-out";
  plate.drawImage(matte, 0, 0, artSize, artSize);

  return images.map((image, i) => {
    const ctx = surface(size);
    const nearest = image ?? images.slice(i).find(Boolean) ?? images[base]!;
    const index = images.indexOf(nearest);
    place(ctx, nearest, index);
    if (index !== base) {
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(matte, 0, 0, artSize, artSize);
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(plate.canvas, 0, 0, artSize, artSize);
    }
    return ctx.canvas;
  });
}
