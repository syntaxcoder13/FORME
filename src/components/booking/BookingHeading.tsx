"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export function BookingHeading() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = root.querySelectorAll(".bk-reveal > *");
      gsap.from(targets, {
        yPercent: 112,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 85%",
          once: true,
        },
      });
      return () => {
        ScrollTrigger.getAll().forEach(st => {
          if (st.trigger === root) st.kill();
        });
      };
    });
    return () => mm.revert();
  }, { scope: ref });

  return (
    <div className="bk-intro" ref={ref}>
      <header className="bk-bar">
        <span>08 / RESERVATIONS</span>
        <span className="wordmark">FORME®</span>
      </header>
      <div className="bk-hero-copy">
        <div className="bk-reveal">
          <h2 id="booking-heading" className="bk-heading">
            Your chair <em>awaits.</em>
          </h2>
        </div>
        <div className="bk-reveal">
          <p className="bk-lead">A little time, just for you.</p>
        </div>
      </div>
    </div>
  );
}
