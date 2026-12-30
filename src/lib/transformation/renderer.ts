import { artSize, registerFrames, surface } from "./imageRegistration";
import { gloss, wipe } from "./masks";
import { drawClippings } from "./particles";
import { stagePosition, stages } from "./stages";

let decoded: Promise<HTMLImageElement | null>[] | undefined;

function preload() {
  decoded ??= stages.map(async ({ file }) => {
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    image.src = `/images/transformation/${file}.png`;
    try {
      if (image.decode) await image.decode();
      else if (!image.complete) await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });
      return image.naturalWidth ? image : null;
    } catch {
      return null;
    }
  });
  return decoded;
}

export function createRenderer(canvas: HTMLCanvasElement, mobile: boolean) {
  const ctx = canvas.getContext("2d")!;
  let incoming: ReturnType<typeof surface>;
  let frames: HTMLCanvasElement[] = [];
  let images: (HTMLImageElement | null)[] | undefined;
  let preview: HTMLImageElement | null = null;
  let disposed = false;
  let loading = false;
  let previewDrawn = false;
  let last = -1;
  let previousCompare = 0;

  function render(percent: number, compare: number, force = false) {
    if (!loading && percent > 0) void load();
    const same = last === percent || (last >= 82 && percent >= 82);
    if (!force && same && previousCompare === compare) return;
    last = percent;
    previousCompare = compare;
    if (percent < 11) return;
    if (!frames.length) {
      if (preview && (!previewDrawn || force)) {
        ctx.drawImage(preview, 0, 0, artSize, artSize);
        previewDrawn = true;
      }
      return;
    }

    const position = stagePosition(percent);
    if (compare > 0) {
      wipe(ctx, incoming, frames[4], frames[0], 4, compare);
      return;
    }
    const cut = Math.min(3, Math.floor(position));
    wipe(ctx, incoming, frames[cut], frames[cut + 1], cut, position - cut);
    drawClippings(ctx, percent, mobile);
    gloss(ctx, (percent - 77) / 5);
  }

  function resize() {
    if ((!images && !preview) || disposed) return;
    const dpr = Math.min(window.devicePixelRatio, mobile ? 1.75 : 2);
    const size = Math.min(artSize, Math.ceil(canvas.clientWidth * dpr));
    if (!size || (size === canvas.width && frames.length)) return;
    if (images) {
      frames = registerFrames(images, size);
      incoming = surface(size);
    }
    canvas.width = canvas.height = size;
    ctx.setTransform(size / artSize, 0, 0, size / artSize, 0, 0);
    render(last, previousCompare, true);
    if (images) canvas.dataset.loaded = frames.length ? "true" : "false";
  }

  async function load() {
    if (loading || disposed) return;
    loading = true;
    const pending = preload();
    // A slow later cut must not block the first portrait on a fast scroll.
    pending[0].then(first => {
      if (disposed || images || !first) return;
      preview = first;
      resize();
    });
    images = await Promise.all(pending);
    preview = null;
    resize();
  }

  // Let the LCP portrait start first. A fast scroll starts decoding immediately.
  const timer = window.setTimeout(load, 450);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return {
    render,
    destroy() {
      disposed = true;
      observer.disconnect();
      window.clearTimeout(timer);
      frames = [];
      delete canvas.dataset.loaded;
    },
  };
}
