import { gsap } from "@/lib/gsap";

export function comparisonControls(section: HTMLElement, reduced: boolean, paint: (value: number) => void) {
  const button = section.querySelector<HTMLButtonElement>(".compare-look")!;
  const label = button.querySelector("span")!;
  const before = section.querySelector<HTMLButtonElement>(".show-before")!;
  const after = section.querySelector<HTMLButtonElement>(".show-after")!;
  const cta = section.querySelector<HTMLElement>(".look-cta")!;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const state = { value: 0 };
  const wipe = gsap.to(state, {
    value: 1, paused: true, duration: .68, ease: "power1.inOut",
    onUpdate: () => paint(state.value),
  });
  let active: boolean | undefined;
  let held = false;
  let selected = false;
  let pointer: number | null = null;

  function select(original: boolean, hold = false, instant = false) {
    selected = original && !!active;
    held = selected && hold;
    button.setAttribute("aria-pressed", String(selected));
    before.setAttribute("aria-pressed", String(selected));
    after.setAttribute("aria-pressed", String(!selected));
    label.textContent = held ? "Release for after" : selected ? "Show after" : "Hold to see before";
    if (instant || reduced) wipe.pause().progress(selected ? 1 : 0);
    else if (selected) wipe.play();
    else wipe.reverse();
  }

  function release() {
    pointer = null;
    if (held) select(false);
  }

  button.addEventListener("pointerdown", event => {
    if (!active || !event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    button.setPointerCapture(pointer);
    select(!selected, true);
  }, options);
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    button.addEventListener(name, event => {
      if (event.pointerId === pointer) release();
    }, options);
  }
  button.addEventListener("keydown", event => {
    if (event.key === " ") {
      event.preventDefault();
      if (!event.repeat) select(true, true);
    }
    if (event.key === "Escape") select(false);
  }, options);
  button.addEventListener("keyup", event => {
    if (event.key === " ") release();
  }, options);
  button.addEventListener("click", event => {
    // Native Enter, assistive technology and programmatic activation.
    if (event.detail === 0) select(!selected);
  }, options);
  button.addEventListener("blur", release, options);
  window.addEventListener("blur", release, options);
  before.addEventListener("click", () => select(true), options);
  after.addEventListener("click", () => select(false), options);

  if (!reduced && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const target = cta.querySelector("button")!;
    const moveX = gsap.quickTo(target, "x", { duration: .4, ease: "power3.out" });
    const moveY = gsap.quickTo(target, "y", { duration: .4, ease: "power3.out" });
    cta.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      const rect = cta.getBoundingClientRect();
      moveX(10 * ((event.clientX - rect.left) / rect.width - .5));
      moveY(8 * ((event.clientY - rect.top) / rect.height - .5));
    }, options);
    cta.addEventListener("pointerleave", () => { moveX(0); moveY(0); }, options);
  }

  return {
    enable(available: boolean) {
      if (active === available) return;
      active = available;
      button.disabled = before.disabled = after.disabled = !active;
      if (!active) pointer = null;
      select(false, false, true);
    },
    destroy() {
      controller.abort();
      wipe.kill();
    },
  };
}
