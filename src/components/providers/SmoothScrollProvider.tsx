"use client";

import Lenis from "lenis";
import { createContext, useContext, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const Scroller = createContext<RefObject<Lenis | null>>({ current: null });
export const useScroller = () => useContext(Scroller);

export function goToServices(lenis: Lenis | null, skip = false) {
  scrollToSection(lenis, "services", skip);
}

export function scrollToSection(lenis: Lenis | null, id: "services" | "artists" | "studio" | "membership" | "booking", skip = false) {
  const section = document.getElementById(id);
  if (!section) return;
  // A click can arrive before ScrollTrigger's debounced resize refresh.
  if (section.dataset.start) ScrollTrigger.refresh();
  const position = section.dataset[skip ? "end" : "start"];
  const target = position ? Number(position) : section.getBoundingClientRect().top + window.scrollY;
  const focus = () => {
    if (section.inert || section.querySelector(".artist-campaign[inert]")) section.dataset.focusRequested = "true";
    else section.focus({ preventScroll: true });
  };
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(target, { duration: skip ? .65 : 1.55, onComplete: focus });
  } else {
    window.scrollTo(0, target);
    focus();
  }
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const scroller = useRef<Lenis | null>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Single global Lenis instance tuned for silky, weighted smooth scrolling.
      const lenis = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        lerp: 0.085,
        wheelMultiplier: 0.92,
        touchMultiplier: 1.0,
        syncTouch: false,
      });
      scroller.current = lenis;
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        scroller.current = null;
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);

  return <Scroller.Provider value={scroller}>{children}</Scroller.Provider>;
}
