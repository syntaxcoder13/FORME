"use client";

import { useRef, useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { scrollToSection, useScroller } from "@/components/providers/SmoothScrollProvider";
import { useOptionalBooking } from "@/context/BookingContext";
import {
  FOOTER_NAV,
  getOpeningHoursSummary,
  LEGAL_LINKS,
  STUDIO_CONTACT,
} from "@/lib/footer/footerConfig";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { FooterBackToTop } from "./FooterBackToTop";
import { FooterCharacter } from "./FooterCharacter";
import { FooterWordmark } from "./FooterWordmark";

function subscribeNoop() {
  return () => {};
}

export function FooterSection() {
  const rootRef = useRef<HTMLElement>(null);
  const scroller = useScroller();
  const booking = useOptionalBooking();
  const hours = getOpeningHoursSummary();

  // Hydration-safe dynamic year (matches SSR cleanly).
  const year = useSyncExternalStore(
    subscribeNoop,
    () => String(new Date().getFullYear()),
    () => "2026",
  );

  useGSAP(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const curve = root.querySelector<HTMLElement>(".ft-curve");
      const upperCols = root.querySelectorAll(".ft-upper-reveal");
      const letters = root.querySelectorAll(".ft-letter-svg, .ft-reg");
      const charRise = root.querySelector<HTMLElement>(".ft-char-rise");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 96%",
          end: "bottom 104%",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });

      // Gently flatten the curved orange top edge as the footer rises into view.
      if (curve) {
        tl.fromTo(curve, { scaleY: 1 }, { scaleY: 0.14, ease: "none", duration: 0.4 }, 0);
      }

      // Upper editorial columns fade & glide softly into position.
      if (upperCols.length > 0) {
        tl.fromTo(
          upperCols,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.06, ease: "power2.out", duration: 0.3 },
          0.04,
        );
      }

      // Oversized FORME® letters rise from behind overflow-hidden masks.
      if (letters.length > 0) {
        tl.fromTo(
          letters,
          { yPercent: 112 },
          { yPercent: 0, stagger: 0.035, ease: "power3.out", duration: 0.38 },
          0.16,
        );
      }

      // Waving barber emerges from below in front of the giant wordmark.
      if (charRise) {
        tl.fromTo(
          charRise,
          { yPercent: 65, rotation: -5, scale: 0.92 },
          { yPercent: 0, rotation: 0, scale: 1, ease: "power2.out", duration: 0.45 },
          0.18,
        );
      }

      return () => {
        ScrollTrigger.getAll().forEach(st => {
          if (st.trigger === root) st.kill();
        });
      };
    });

    // Subtle desktop pointer parallax: character moves up to 10px, wordmark moves slightly slower oppositely.
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const charLayer = root.querySelector(".ft-char-parallax");
      const typeLayer = root.querySelector(".ft-wordmark-parallax");
      if (!charLayer || !typeLayer) return;

      const cx = gsap.quickTo(charLayer, "x", { duration: 0.75, ease: "power3.out" });
      const cy = gsap.quickTo(charLayer, "y", { duration: 0.75, ease: "power3.out" });
      const tx = gsap.quickTo(typeLayer, "x", { duration: 0.95, ease: "power3.out" });
      const ty = gsap.quickTo(typeLayer, "y", { duration: 0.95, ease: "power3.out" });

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const dx = (e.clientX / window.innerWidth) * 2 - 1;
        const dy = (e.clientY / window.innerHeight) * 2 - 1;
        cx(dx * 10);
        cy(dy * 6);
        tx(-dx * 6);
        ty(-dy * 3);
      };
      const reset = () => { cx(0); cy(0); tx(0); ty(0); };

      root.addEventListener("pointermove", move, { passive: true });
      root.addEventListener("pointerleave", reset, { passive: true });
      return () => {
        root.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", reset);
      };
    });

    return () => mm.revert();
  }, { scope: rootRef });

  const hasContactLinks = Boolean(
    STUDIO_CONTACT.instagramUrl || STUDIO_CONTACT.whatsappUrl || STUDIO_CONTACT.email,
  );

  return (
    <footer id="footer" className="ft-section" ref={rootRef} aria-labelledby="ft-heading">
      {/* Gently curved upper orange horizon rising beneath #booking */}
      <div className="ft-curve-wrap" aria-hidden="true">
        <svg
          className="ft-curve"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path d="M0,120 Q720,0 1440,120 L1440,120 L0,120 Z" fill="#FF490B" />
        </svg>
      </div>

      <div className="ft-surface">
        {/* Upper 3-column editorial footer */}
        <div className="ft-upper">
          <div className="ft-col ft-col-lead ft-upper-reveal">
            <span className="ft-spark" aria-hidden="true" />
            <h2 id="ft-heading" className="ft-heading">See you soon.</h2>
            <button
              type="button"
              className="ft-cta"
              onClick={() => {
                if (booking) booking.openBooking({ source: "footer" });
                else scrollToSection(scroller.current, "booking");
              }}
            >
              <span>Book a chair</span>
              <ArrowUpRight size="1.15em" strokeWidth={2.2} aria-hidden />
            </button>
          </div>

          <nav className="ft-col ft-upper-reveal" aria-label="Footer navigation">
            <h3 className="ft-col-label">Explore</h3>
            <ul className="ft-links">
              {FOOTER_NAV.map(item => (
                <li key={item.target}>
                  <a
                    href={item.href}
                    className="ft-link"
                    onClick={event => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      if (window.location.hash !== item.href) {
                        window.history.pushState(null, "", item.href);
                      }
                      scrollToSection(scroller.current, item.target);
                    }}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-col ft-upper-reveal">
            <h3 className="ft-col-label">Find us</h3>
            <div className="ft-find">
              <div className="ft-find-block">
                <span className="ft-find-key">Opening hours</span>
                <p>{hours.schedule}</p>
                <p className="ft-find-muted">{hours.timezone}</p>
              </div>
              {STUDIO_CONTACT.address && (
                <div className="ft-find-block">
                  <span className="ft-find-key">Studio</span>
                  <p>{STUDIO_CONTACT.address}</p>
                </div>
              )}
              {STUDIO_CONTACT.phone && (
                <div className="ft-find-block">
                  <span className="ft-find-key">Phone</span>
                  <a className="ft-link" href={`tel:${STUDIO_CONTACT.phone.replace(/\s+/g, "")}`}>
                    <span>{STUDIO_CONTACT.phone}</span>
                  </a>
                </div>
              )}
              {hasContactLinks && (
                <ul className="ft-socials" aria-label="Social and contact links">
                  {STUDIO_CONTACT.instagramUrl && (
                    <li>
                      <a className="ft-link" href={STUDIO_CONTACT.instagramUrl} target="_blank" rel="noreferrer">
                        <span>Instagram</span>
                      </a>
                    </li>
                  )}
                  {STUDIO_CONTACT.whatsappUrl && (
                    <li>
                      <a className="ft-link" href={STUDIO_CONTACT.whatsappUrl} target="_blank" rel="noreferrer">
                        <span>WhatsApp</span>
                      </a>
                    </li>
                  )}
                  {STUDIO_CONTACT.email && (
                    <li>
                      <a className="ft-link" href={`mailto:${STUDIO_CONTACT.email}`}>
                        <span>Email</span>
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Grand Finale Stage: oversized FORME® wordmark behind waving barber */}
        <div className="ft-stage">
          <FooterWordmark />
          <FooterCharacter />
        </div>

        {/* Minimal bottom bar */}
        <div className="ft-bottom">
          <p className="ft-copy">© {year} FORME® Studio</p>
          {LEGAL_LINKS.length > 0 && (
            <ul className="ft-legal" aria-label="Legal">
              {LEGAL_LINKS.map(link => (
                <li key={link.href}>
                  <a href={link.href} className="ft-link"><span>{link.label}</span></a>
                </li>
              ))}
            </ul>
          )}
          <FooterBackToTop />
        </div>
      </div>
    </footer>
  );
}
