import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { createStoryGeometry } from "@/lib/storyGeometry";
import { createMakeover } from "@/lib/transformation/makeover";
import type { ServiceControls } from "@/components/services/ServicesSection";
import { servicesTimeline } from "@/lib/services/timeline";

export function useStoryTimeline(stage: RefObject<HTMLDivElement | null>, services: RefObject<ServiceControls | null>) {
  useGSAP(() => {
    const root = stage.current!;
    const media = gsap.matchMedia();

    media.add({
      desktop: "(min-aspect-ratio: 1/1)",
      mobile: "(max-aspect-ratio: 1/1)",
      spacious: "(min-height: 640px) and (min-width: 900px)",
      reduced: "(prefers-reduced-motion: reduce)",
    }, context => {
      const mobile = context.conditions!.mobile;
      const reduced = context.conditions!.reduced;
      const makeover = createMakeover(root, mobile, reduced);
      if (reduced) {
        services.current?.visible(true);
        return () => makeover.destroy();
      }

      root.dataset.pinned = "true";
      const geometry = createStoryGeometry(root, mobile);
      const { motion } = geometry;
      // Keep the original 100 units and their physical scroll distance.
      const precisionDistance = mobile ? 2.4 : 3.5;
      const makeoverDistance = mobile ? 3.2 : 4.5;
      const unit = makeoverDistance / precisionDistance;
      const at = (percent: number) => 100 + percent * unit;
      const haircut = { percent: 0 };
      function render(time: number) {
        geometry.draw(Math.min(100, time));
        makeover.update(haircut.percent);
        rituals.draw(time);
      }
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
        onUpdate() { render(this.time()); },
      });

      tl.to(".nav-departure", { y: -60, opacity: 0, duration: 9 }, 0)
        .to(".line-mask", { yPercent: -55, opacity: 0, stagger: 1.6, duration: 9 }, 1)
        .to(".explore-frame", { y: 32, opacity: 0, duration: 8 }, 1)
        .to(".spark-frame", { scale: 0, rotation: 90, duration: 10 }, 0)
        .to(".badge-frame", { scale: 0, rotation: 65, opacity: 0, duration: 11 }, 0)
        .to(".hint-frame", { opacity: 0, duration: 5 }, 0)
        .to(".hero-type g", {
          y: -1960, rotation: (i: number) => i % 2 ? 2 : -2,
          svgOrigin: "2560 900", duration: 12, stagger: 1.4, ease: "power2.in",
        }, 1.5)
        .to(motion, { push: 1, duration: 20, ease: "power1.inOut" }, 0)
        .to(motion, { zoom: 1, duration: 11, ease: "power2.inOut" }, 19)
        .to(motion, { wipe: 1, duration: 4, ease: "none" }, 30)
        .to(motion, { turn: 1, duration: 13, ease: "power2.inOut" }, 34)
        .to(motion, { pose: 1, duration: 18, ease: "sine.inOut" }, 47)
        .fromTo(".scissors", { "--opening": "12deg" }, { "--opening": "5deg", duration: 9 }, 34)
        .to(".scissors", { "--opening": () => geometry.opening(), duration: 17, ease: "sine.inOut" }, 45)
        .fromTo(".scissors", { "--shine": "140%" }, { "--shine": "-40%", duration: 21, ease: "none" }, 35)
        .from(".craft-top", { opacity: 0, y: -24, duration: 8 }, 39)
        .from(".craft-bottom", { opacity: 0, y: 32, duration: 8 }, 43);

      // Keep both copies in registration for the entire reveal, in both directions.
      for (const side of ["upper", "lower"]) {
        tl.from(`.paper-${side} text`, {
          y: 1820, duration: 10, stagger: .55, ease: "power3.out",
        }, 40);
      }

      const strands = gsap.utils.toArray<HTMLElement>(".strand", root).slice(0, mobile ? 7 : 15);
      tl.from(strands, { opacity: 0, duration: 7, stagger: .24 }, 42)
        .fromTo(strands, { y: 12 }, {
          y: (i: number) => -9 - (i % 5) * 6,
          x: (i: number) => i % 2 ? 11 : -12,
          rotation: (i: number) => i % 2 ? 38 : -30,
          duration: 28, ease: "sine.inOut",
        }, 43)
        .to(motion, { align: 1, duration: 7 }, 63)
        .to(motion, { snip: 1, duration: 13, ease: "power1.inOut" }, 68)
        .to(".scissors", { "--opening": "0deg", duration: 11, ease: "power2.in" }, 65)
        .to(".scissors", { "--shine": "140%", duration: 12, ease: "none" }, 66)
        .to(motion, { trace: 1, duration: 7, ease: "power1.in" }, 70)
        .to(".incision", { opacity: 0, duration: 1.5 }, 77)
        .to(".craft-top", { y: -45, opacity: 0, duration: 7 }, 68)
        .to(".craft-bottom", { y: 46, opacity: 0, duration: 7 }, 67)
        .to(strands, {
          y: () => geometry.fallDistance(),
          x: (i: number) => i % 2 ? -42 : 54,
          rotation: (i: number) => i % 2 ? 165 : -195,
          duration: 14, stagger: .18, ease: "power2.in",
        }, 74)
        .to(strands, { opacity: 0, duration: 6, stagger: .13 }, 80)
        .to(motion, { split: 1, duration: 18.5, ease: "power1.inOut" }, 75.5)
        .to(motion, { exit: 1, duration: 13, ease: "power2.in" }, 79)
        .from("#makeover-title em", { yPercent: 135, duration: 12, ease: "power3.out" }, 88);

      tl.to(haircut, { percent: 100, duration: 100 * unit, ease: "none" }, at(0))
        .to("#makeover-title", {
          scale: () => mobile ? .57 : Math.min(.65, root.clientHeight / root.clientWidth * 1.16),
          y: () => -.36 * root.clientHeight, duration: 12 * unit, ease: "power2.inOut",
        }, at(0))
        .from(".makeover-labels", { y: -14, opacity: 0, duration: 7 * unit }, at(5))
        .from(".customer", {
          yPercent: 35, scale: .94, opacity: 0, duration: 10 * unit, ease: "power3.out",
        }, at(12))
        .fromTo(".look-index, .look-info, .look-progress", {
          "--enter": "20px", opacity: 0,
        }, {
          "--enter": "0px", opacity: 1, duration: 6 * unit, stagger: unit, ease: "power2.out",
        }, at(14))
        .to(".customer-camera", { scale: 1.022, duration: 15 * unit }, at(37))
        .fromTo(".finish-star", { scale: .15, rotation: -24, opacity: 0 }, {
          scale: 1, rotation: 0, opacity: 1, stagger: .66 * unit, duration: 2 * unit,
        }, at(78))
        .to(".finish-star", {
          scale: .25, rotation: 25, opacity: 0, stagger: .55 * unit, duration: 2.5 * unit,
        }, at(81.6))
        .from(".compare-look", { y: 14, opacity: 0, duration: 3 * unit }, at(80))
        .from(".look-cta-reveal", { yPercent: 125, duration: 5 * unit, ease: "power3.out" }, at(94.5));

      const rituals = servicesTimeline(root, services, tl, at(100), 100 / precisionDistance,
        !mobile && context.conditions!.spacious, mobile);
      render(0);
      ScrollTrigger.create({
        trigger: root,
        animation: tl,
        start: "top top",
        end: () => "+=" + Math.round(root.clientHeight * (precisionDistance + makeoverDistance + rituals.distance)),
        pin: true,
        scrub: .65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: self => rituals.input(self.scroll()),
        onRefresh: () => {
          geometry.refresh();
          rituals.refresh();
          render(tl.time());
        },
      });

      return () => {
        delete root.dataset.pinned;
        geometry.clear();
        rituals.destroy();
        makeover.destroy();
      };
    }, root);
    const followHash = () => {
      const target = root.querySelector<HTMLElement>("#services")!;
      if (location.hash === "#services" && target.dataset.start) {
        window.scrollTo(0, Number(target.dataset.start));
      }
    };
    const frame = requestAnimationFrame(followHash);
    window.addEventListener("hashchange", followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", followHash);
      media.revert();
    };
  }, { scope: stage });
}
