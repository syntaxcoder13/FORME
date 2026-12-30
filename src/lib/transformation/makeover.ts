import { comparisonControls } from "./controls";
import { createRenderer } from "./renderer";
import { booking, clamp, smooth, stagePosition, stages } from "./stages";

function slide(items: HTMLElement[], position: number, comparison: number) {
  items.forEach((item, i) => {
    // A direct comparison moves only the current and original captions.
    const original = i === 0 && comparison > 0;
    const offset = original ? comparison - 1 : Math.max(-1, Math.min(1, i - position)) + comparison;
    const distance = original ? 1 - comparison : Math.abs(i - position) + comparison;
    item.style.transform = `translateY(${offset * 80}%)`;
    item.style.opacity = String(1 - smooth(distance / .8));
    item.setAttribute("aria-hidden", String((comparison >= .5 ? 0 : Math.round(position)) !== i));
  });
}

export function createMakeover(stage: HTMLElement, mobile: boolean, reduced: boolean) {
  const section = stage.querySelector<HTMLElement>(".transformation")!;
  const canvas = section.querySelector("canvas")!;
  const renderer = createRenderer(canvas, mobile);
  const numbers = Array.from(section.querySelectorAll<HTMLElement>(".number-window span"));
  const captions = Array.from(section.querySelectorAll<HTMLElement>(".look-caption"));
  const progress = section.querySelector<HTMLElement>(".progress-track")!;
  const thumb = section.querySelector<HTMLElement>(".progress-thumb")!;
  const cta = section.querySelector<HTMLElement>(".look-cta")!;
  let percent = reduced ? 100 : 0;
  let compare = 0;
  let lastIndex = -1;
  let lastCaption = -1;
  let lastComparison = -1;

  function paint() {
    renderer.render(percent, compare);
    const position = stagePosition(percent);
    const step = Math.min(3, Math.floor(position));
    const index = step + smooth((position - step - .34) / .19);
    const caption = index + smooth((percent - 93) / 3);
    const change = smooth((compare - .25) / .5);
    if (index !== lastIndex || caption !== lastCaption || change !== lastComparison) {
      slide(numbers, index, change);
      slide(captions, caption, change);
      lastIndex = index;
      lastCaption = caption;
      lastComparison = change;
      const title = change >= .5 ? stages[0].title : percent >= 94.5 ? booking.title : stages[Math.round(index)].title;
      canvas.setAttribute("aria-label", "Customer in a barber chair. " + title);
    }
    const value = clamp(position / 4) * 100 * (1 - compare);
    thumb.style.left = value + "%";
    progress.setAttribute("aria-valuenow", String(Math.round(value)));
    cta.inert = percent < 96 || compare > 0;
    cta.style.opacity = String(1 - compare);
  }

  const controls = comparisonControls(section, reduced, value => {
    compare = value;
    paint();
  });

  function update(next: number) {
    if (next === percent && lastIndex >= 0) return;
    percent = next;
    controls.enable(next >= 81.95);
    paint();
  }
  update(percent);

  return {
    update,
    destroy() {
      controls.destroy();
      renderer.destroy();
    },
  };
}
