import { useLayoutEffect, useRef, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { featured, type PlanId } from "@/lib/membership/plans";

export function useCardSelection(root: RefObject<HTMLDivElement | null>, selected: PlanId) {
  const center = useRef<PlanId>(featured);
  const slots = useRef<Record<PlanId, number>>({ essential:-1, signature:0, prive:1 });

  useLayoutEffect(() => {
    const deck = root.current!;
    const card = (id: PlanId) => deck.querySelector<HTMLElement>('[data-tier="' + id + '"]')!;
    const target = card(selected);
    const media = gsap.matchMedia();
    const previous = center.current;
    if (previous !== selected) {
      const side = slots.current[selected];
      slots.current[previous] = side;
      slots.current[selected] = 0;
      center.current = selected;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tl = gsap.timeline({defaults:{ease:"power2.inOut"}});
      const items = Array.from(deck.querySelectorAll<HTMLElement>(".club-place"));
      const other = items.find(el => el !== target && el !== card(previous))!;
      // Move the two changing cards clear of one another before swapping depth.
      for (const el of items) {
        const id = el.dataset.tier as PlanId;
        const rise = el.querySelector(".club-rise")!;
        const glint = el.querySelector(".club-light b")!;
        gsap.set(glint, {xPercent:-100, opacity:0});
        if (el !== other) {
          tl.to(el, {"--slot": el === target ? side * 1.02 : -side * .13, "--front":.48, duration:.25},0)
            .to(rise, {yPercent:el === target ? -9 : 5, duration:.25},0);
        }
        tl.set(el, {zIndex:el === target ? 3 : el === other ? 1 : 2},.25)
          .to(el, {"--slot": slots.current[id], "--front":el === target ? 1 : 0, duration:.5, ease:"power3.out"},.25)
          .to(rise, {yPercent:0,duration:.5,ease:"power3.out"},.25);
      }
      if (!reduced) tl.fromTo(target.querySelector(".club-light b"), {xPercent:-100,opacity:1},
        {xPercent:100,duration:.67,ease:"power1.inOut"},.36);
      // Kill at the current pose on rapid selection, so the next motion can
      // continue from it. React owns the original, resting inline styles.
      deck.classList.add("swapping");
      tl.call(() => deck.classList.remove("swapping"),[],.73);
      if (reduced) { tl.progress(1); deck.classList.remove("swapping"); }
      return setup(tl);
    }
    return setup();

    function setup(tl?: gsap.core.Timeline) {
      media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const button = target.querySelector<HTMLElement>("button")!;
        const tilt = target.querySelector<HTMLElement>(".club-tilt")!;
        const light = target.querySelector<HTMLElement>(".club-light i")!;
        const shadow = target.querySelector<HTMLElement>(".club-shadow")!;
        const controller = new AbortController();
        const options = {signal:controller.signal};
        const quick = (el: HTMLElement, prop: string) => gsap.quickTo(el,prop,{duration:.48,ease:"power3.out"});
        const rx = quick(tilt,"rotationX"), ry = quick(tilt,"rotationY"), depth = quick(tilt,"z");
        const shine = quick(light,"opacity"), beam = quick(light,"xPercent"), vertical = quick(light,"yPercent");
        const drift = quick(shadow,"xPercent"), soften = quick(shadow,"scale");
        let rect: DOMRect | undefined;
        function reset() {
          rect = undefined;
          rx(0); ry(0); depth(0); shine(0); drift(0); soften(1);
        }
        button.addEventListener("pointermove", e => {
          if (e.pointerType !== "mouse" || deck.classList.contains("swapping")) return;
          rect ??= button.getBoundingClientRect();
          const clamp = gsap.utils.clamp(-1,1);
          const x = clamp(2 * (e.clientX - rect.left) / rect.width - 1);
          const y = clamp(2 * (e.clientY - rect.top) / rect.height - 1);
          rx(-y * 8); ry(x * 10); depth(15);
          beam(x * 44); vertical(y * 14); shine(1); drift(-x * 3); soften(1.1);
        },options);
        button.addEventListener("pointerleave",reset,options);
        window.addEventListener("resize",reset,options);
        window.addEventListener("scroll",() => { if (rect) reset(); },options);
        return () => controller.abort();
      });
      return () => {
        tl?.kill();
        media.revert();
        deck.classList.remove("swapping");
      };
    }
  }, [root, selected]);
}
