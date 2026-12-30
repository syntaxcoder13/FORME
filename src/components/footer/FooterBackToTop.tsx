"use client";

import { useRef } from "react";
import { ArrowUp } from "lucide-react";
import { useScroller } from "@/components/providers/SmoothScrollProvider";
import { gsap, useGSAP } from "@/lib/gsap";

export function FooterBackToTop() {
  const scroller = useScroller();
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const btn = wrap.querySelector<HTMLButtonElement>("button");
    if (!btn) return;
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const box = wrap.getBoundingClientRect();
        const dx = ((e.clientX - box.left) / box.width) * 2 - 1;
        const dy = ((e.clientY - box.top) / box.height) * 2 - 1;
        xTo(dx * 7);
        yTo(dy * 7);
      };
      const reset = () => { xTo(0); yTo(0); };
      wrap.addEventListener("pointermove", move, { passive: true });
      wrap.addEventListener("pointerleave", reset, { passive: true });
      return () => {
        wrap.removeEventListener("pointermove", move);
        wrap.removeEventListener("pointerleave", reset);
      };
    });
    return () => mm.revert();
  }, { scope: wrapRef });

  const scrollTop = () => {
    const lenis = scroller.current;
    if (lenis) {
      lenis.reset();
      lenis.scrollTo(0, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 3) });
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="ft-top-wrap" ref={wrapRef}>
      <button type="button" className="ft-top-btn" onClick={scrollTop} aria-label="Back to top">
        <span className="ft-top-label">Back to top</span>
        <span className="ft-top-circle" aria-hidden="true">
          <ArrowUp size={18} strokeWidth={2.2} />
        </span>
      </button>
    </div>
  );
}
