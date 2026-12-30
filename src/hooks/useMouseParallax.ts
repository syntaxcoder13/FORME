import type { RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

function mover(element: Element, duration: number) {
  const options = { duration, ease: "power3.out" };
  const moveX = gsap.quickTo(element, "x", options);
  const moveY = gsap.quickTo(element, "y", options);
  return (x: number, y: number) => {
    moveX(x);
    moveY(y);
  };
}

export function useMouseParallax(stage: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = stage.current!;
    const media = gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const portrait = mover(root.querySelector(".portrait-motion")!, 0.85);
      const type = mover(root.querySelector(".hero-type")!, 1);
      const target = root.querySelector<HTMLElement>(".booking-target")!;
      const magnet = mover(target.querySelector("button")!, 0.45);

      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || window.scrollY > 0) return;
        const x = (event.clientX / window.innerWidth) * 2 - 1;
        const y = (event.clientY / window.innerHeight) * 2 - 1;
        portrait(x * 10, y * 6);
        type(-x * 5, -y * 3);
      };
      const attract = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || window.scrollY > 0) return;
        const box = target.getBoundingClientRect();
        const x = event.clientX - box.left - box.width / 2;
        const y = event.clientY - box.top - box.height / 2;
        const strength = Math.min(0.17, 8 / Math.max(1, Math.hypot(x, y)));
        magnet(x * strength, y * strength);
      };
      const release = () => magnet(0, 0);
      const reset = () => {
        portrait(0, 0);
        type(0, 0);
        release();
      };

      const controller = new AbortController();
      const options = { signal: controller.signal, passive: true };
      // Ease the portrait back to rest before the camera reaches the screw.
      let resting = false;
      window.addEventListener("scroll", () => {
        if (!resting && window.scrollY > 0) reset();
        resting = window.scrollY > 0;
      }, options);
      root.addEventListener("pointermove", move, options);
      root.addEventListener("pointerleave", reset, options);
      window.addEventListener("blur", reset, options);
      target.addEventListener("pointermove", attract, options);
      target.addEventListener("pointerleave", release, options);
      return () => controller.abort();
    });
    return () => media.revert();
  }, { scope: stage });
}
