"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FOOTER_MESSAGES } from "@/lib/footer/footerConfig";
import { gsap } from "@/lib/gsap";

export function FooterCharacter() {
  const [open, setOpen] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const interactedRef = useRef(false);

  const cycleMessage = () => {
    if (!interactedRef.current) {
      interactedRef.current = true;
      setOpen(true);
      return;
    }
    setOpen(true);
    setMsgIndex(i => (i + 1) % FOOTER_MESSAGES.length);
  };

  useEffect(() => {
    const node = bubbleRef.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(node, { opacity: open ? 1 : 0, scale: 1, rotation: -2 });
      return;
    }
    if (open) {
      gsap.fromTo(
        node,
        { opacity: 0, scale: 0.78, rotation: -7, y: 10 },
        { opacity: 1, scale: 1, rotation: -2, y: 0, duration: 0.34, ease: "back.out(1.6)" },
      );
    } else {
      gsap.to(node, { opacity: 0, scale: 0.85, rotation: -6, y: 6, duration: 0.2, ease: "power2.in" });
    }
  }, [open, msgIndex]);

  return (
    <div className="ft-char-rise">
      <div className="ft-char-parallax">
        <button
          type="button"
          className="ft-char-trigger"
          aria-label="Say hello to the FORME barber"
          aria-describedby={open ? "ft-speech-bubble" : undefined}
          onMouseEnter={() => {
            if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              setOpen(true);
            }
          }}
          onMouseLeave={() => {
            if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
              setOpen(false);
            }
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onClick={cycleMessage}
          onKeyDown={event => {
            if (event.key === "Escape") setOpen(false);
          }}
        >
          <Image
            src="/images/footer/goodbye-barber.png"
            alt="Smiling FORME barber winking and waving goodbye in an orange apron"
            width={1254}
            height={1254}
            unoptimized
            loading="lazy"
            draggable={false}
            className="ft-char-img"
          />
        </button>

        <div
          id="ft-speech-bubble"
          ref={bubbleRef}
          className="ft-bubble"
          role="status"
          aria-live="polite"
          data-open={open || undefined}
        >
          <span>{FOOTER_MESSAGES[msgIndex]}</span>
          <i className="ft-bubble-tail" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
