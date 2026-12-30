import type { RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export function useArtistParallax(chapter: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = chapter.current!;
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const settings = { duration: .8, ease: "power3.out" };
      const move = (selector: string, amountX: number, amountY: number) => {
        const elements = root.querySelectorAll(selector);
        const x = gsap.quickTo(elements, "x", settings);
        const y = gsap.quickTo(elements, "y", settings);
        return (dx: number, dy: number) => { x(dx * amountX); y(dy * amountY); };
      };
      const layers = [
        move(".artist-image", 9, 6), move(".artist-type svg", -14, -5),
        move(".artist-info,.artist-skills", 3, 2),
      ];
      const magnet = move(".artist-button", 6, 4);
      const button = root.querySelector<HTMLElement>(".artist-booking")!;
      const controller = new AbortController();
      const opts = { signal: controller.signal, passive: true };
      root.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse") return;
        const x = e.clientX * 2 / innerWidth - 1;
        const y = e.clientY * 2 / innerHeight - 1;
        layers.forEach(update => update(x, y));
      }, opts);
      root.addEventListener("pointerleave", () => layers.forEach(update => update(0,0)), opts);
      button.addEventListener("pointermove", e => {
        const box = button.getBoundingClientRect();
        magnet((e.clientX - box.x) * 2 / box.width - 1, (e.clientY - box.y) * 2 / box.height - 1);
      }, opts);
      button.addEventListener("pointerleave", () => magnet(0,0), opts);
      return () => controller.abort();
    }, root);
    return () => mm.revert();
  }, { scope: chapter });
}
