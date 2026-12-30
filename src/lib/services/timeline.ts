import type { RefObject } from "react";
import type { ServiceControls } from "@/components/services/ServicesSection";
import type { gsap } from "@/lib/gsap";
import { services } from "./services";

export function servicesTimeline(
  root: HTMLElement, controls: RefObject<ServiceControls | null>,
  tl: gsap.core.Timeline, start: number, unit: number, sequence: boolean, mobile: boolean,
) {
  const section = root.querySelector<HTMLElement>("#services")!;
  const tail = document.querySelector<HTMLElement>(".ritual-tail")!;
  const previous = root.querySelector<HTMLElement>(".transformation")!;
  const distance = mobile ? .72 : 1;
  const exploration = sequence ? 3.15 : 0;
  const duration = distance * unit;
  const at = (fraction: number) => start + duration * fraction;
  const state = { lift: 0, progress: 0 };
  const entry = start / unit + distance;
  const index = () => Math.min(services.length - 1, Math.floor(state.progress / .14));
  let visible = false;
  let lastScroll = 0;
  let loaded = false;
  section.inert = true;
  if (sequence) section.dataset.sequence = "true";
  else root.dataset.flow = "true";

  tl.fromTo(previous, { "--depart": 0 }, { "--depart": 1, duration: duration * .43, ease: "power1.inOut" }, at(.04))
    .fromTo(".customer", { yPercent: 0, scale: 1 }, {
      yPercent: 31, scale: .92, immediateRender: false, duration: duration * .5, ease: "power1.inOut",
    }, at(.055))
    .to(state, { lift: 1, duration: duration * .65, ease: "power2.inOut" }, at(.115))
    .fromTo(".product-entry", { xPercent: 62, yPercent: 87, scale: 1.26, rotation: 29, opacity: 0 },
      { xPercent: 0, yPercent: 0, scale: 1, rotation: 0, opacity: 1,
        duration: duration * .68, ease: "power3.out" }, at(.235))
    .from(".ritual-bar", { opacity: 0, y: -16, duration: duration * .23 }, at(.54))
    .from("#rituals-heading > span > *", { yPercent: 126, stagger: duration * .055,
      duration: duration * .27, ease: "power3.out" }, at(.51))
    .from(".row-content", { yPercent: 112, stagger: duration * .034,
      duration: duration * .205, ease: "power3.out" }, at(.575))
    .from(".row-rule", { scaleX: 0, stagger: duration * .034,
      duration: duration * .21, ease: "power2.out" }, at(.585))
    .from(".ritual-star", { opacity: 0, duration: duration * .18 }, at(.64))
    .from(".service-details", { opacity: 0, y: 24, duration: duration * .24 }, at(.69));
  if (sequence) tl.to(state, { progress: 1, duration: exploration * unit, ease: "none" }, at(1));

  function refresh() {
    section.dataset.start = String(Math.round(entry * root.clientHeight));
    section.dataset.end = String(Math.round((entry + exploration) * root.clientHeight));
    // The pin occupies one screen. Reserve the rest of the menu in normal
    // document flow so a phone can scroll past the end of the pin.
    tail.style.height = Math.max(0, section.offsetHeight - root.clientHeight) + "px";
  }
  const observer = new ResizeObserver(refresh);
  if (!sequence) observer.observe(section);
  refresh();

  return {
    distance: distance + exploration,
    refresh,
    input(y: number) {
      if (!loaded && y > root.clientHeight * 2) {
        loaded = true;
        controls.current?.preload();
      }
      if (Math.abs(y - lastScroll) < 9) return;
      lastScroll = y;
      if (sequence && visible) controls.current?.scroll(index(), true);
    },
    draw(time: number) {
      const phase = (time - start) / duration;
      const next = phase > .04;
      if (next !== visible) {
        visible = next;
        previous.toggleAttribute("data-departing", visible);
        controls.current?.visible(visible);
        if (!visible) controls.current?.scroll(0, true);
      }
      section.style.visibility = visible ? "visible" : "hidden";
      if (!visible) {
        previous.inert = false;
        section.inert = true;
        return;
      }
      previous.inert = phase > .1;
      section.inert = phase < .94;
      if (!section.inert && section.dataset.focusRequested) {
        delete section.dataset.focusRequested;
        section.focus({ preventScroll: true });
      }
      section.style.clipPath = state.lift >= 1 ? "none" :
        "ellipse(108% 120svh at 50% " + (220 - 160 * state.lift) + "svh)";
      if (sequence) controls.current?.scroll(index(), false);
    },
    destroy() {
      observer.disconnect();
      tail.style.removeProperty("height");
      section.inert = previous.inert = false;
      previous.removeAttribute("data-departing");
      section.style.removeProperty("clip-path");
      section.style.removeProperty("visibility");
      delete section.dataset.sequence;
      delete section.dataset.start;
      delete section.dataset.end;
      delete root.dataset.flow;
      controls.current?.visible(false);
    },
  };
}
