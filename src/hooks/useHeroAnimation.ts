import type { RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export function useHeroAnimation(stage: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = stage.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: reduce)", () => {
      root.dataset.ready = "true";
    });
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // If hydration arrived after the CSS fallback, keep the visible layout.
      if (root.dataset.ready || getComputedStyle(root).opacity === "1") {
        root.dataset.ready = "true";
        return;
      }

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.18 }, 0)
        .from(".hero-type text", { y: 1820, duration: 0.82, stagger: 0.07, ease: "power4.out" }, 0.1)
        .from(".portrait", { y: 100, scale: 0.96, opacity: 0, duration: 1.1 }, 0.35)
        .from(".masthead", { y: -14, opacity: 0, duration: 0.65 }, 0.65)
        .from(".line-mask > *", { yPercent: 125, duration: 0.69, stagger: 0.1 }, 0.85)
        .from(".spark", { scale: 0.4, rotation: -35, opacity: 0, duration: 0.57 }, 1.05)
        .from(".explore", { opacity: 0, y: 10, duration: 0.52 }, 1.15)
        .from(".badge", { rotation: -40, scale: 0.7, opacity: 0, duration: 0.55 }, 1.25)
        .from(".scroll-hint", { opacity: 0, y: -7, duration: 0.4 }, 1.4);

      let cancelled = false;
      let frame = 0;
      const reveal = () => {
        if (cancelled || frame) return;
        frame = requestAnimationFrame(() => {
          root.dataset.ready = "true";
          tl.play();
        });
      };
      const portrait = root.querySelector<HTMLImageElement>(".portrait img");
      const timeout = window.setTimeout(reveal, 900);
      Promise.allSettled([document.fonts.ready, portrait?.decode()]).then(reveal);

      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
        window.clearTimeout(timeout);
      };
    }, root);

    return () => {
      media.revert();
      // React can remount effects on the same DOM node in Strict Mode.
      delete root.dataset.ready;
    };
  }, { scope: stage });
}
