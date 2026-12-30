import { useRef, type RefObject } from "react";
import { useScroller } from "@/components/providers/SmoothScrollProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { artists, stops } from "@/lib/artists/artists";
import { createArtistRenderer } from "@/lib/artists/render";

type Destination = number | "prev" | "next" | "skip";

function prepareImages(stage: HTMLElement) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) load();
  }, { rootMargin: "180% 0px" });
  function load() {
    observer.disconnect();
    window.clearTimeout(timeout);
    stage.querySelectorAll<HTMLImageElement>(".artist-image").forEach(image => {
      image.loading = "eager";
      image.decode?.().catch(() => { /* Image error handler retries the original PNG. */ });
    });
  }
  const timeout = window.setTimeout(load, 2600);
  observer.observe(stage);
  return () => { observer.disconnect(); clearTimeout(timeout); };
}

export function useArtistsTimeline(chapter: RefObject<HTMLDivElement | null>, select: (i: number) => void) {
  const scroller = useScroller();
  const navigate = useRef<(target: Destination) => void>(() => {});
  useGSAP(() => {
    const root = chapter.current!;
    const stage = root.querySelector<HTMLElement>("#artists")!;
    const campaign = stage.querySelector<HTMLElement>(".artist-campaign")!;
    const services = document.getElementById("services")!;
    const cleanupImages = prepareImages(stage);
    const media = gsap.matchMedia();
    const total = artists.length;
    let requested: number | null = null;
    let current = 0;

    media.add({
      desktop: "(min-width: 900px) and (min-height: 640px) and (orientation: landscape)",
      reduced: "(prefers-reduced-motion: reduce)",
      all: "all",
    }, context => {
      const { desktop, reduced } = context.conditions!;
      const renderer = createArtistRenderer(stage, index => { current = index; select(index); });
      const nextIndex = (dest: Destination) => {
        if (typeof dest === "number") return dest;
        if (dest === "skip") return total - 1;
        return ((requested ?? current) + (dest === "next" ? 1 : -1) + total) % total;
      };
      requested = null;
      if (reduced || !desktop) {
        let tween: gsap.core.Tween | undefined;
        renderer.pair(current, current, 0);
        navigate.current = dest => {
          const to = nextIndex(dest);
          const from = current;
          tween?.kill();
          if (reduced || from === to) {
            requested = null;
            renderer.pair(to, to, 0);
            return;
          }
          requested = to;
          const state = { value: 0 };
          tween = gsap.to(state, {
            value: 1, ease: "none", duration: .68,
            onUpdate: () => renderer.pair(from, to, state.value),
            onComplete: () => { requested = null; },
          });
        };
        return () => { tween?.kill(); };
      }

      // The new pin is a sibling of the previous pin. At its start the two
      // cream screens share the same top edge, with Services still visible.
      root.dataset.pinned = "true";
      const clock = { percent: 0 };
      let leavingServices = false;
      function paint() {
        const p = clock.percent;
        renderer.draw(p);
        const hidden = p < 11.6;
        if (campaign.inert !== hidden) campaign.inert = hidden;
        if (leavingServices !== (p > .5)) {
          leavingServices = p > .5;
          services.inert = leavingServices;
        }
        if (!hidden && stage.dataset.focusRequested) {
          delete stage.dataset.focusRequested;
          stage.focus({ preventScroll: true });
        }
      }
      const tl = gsap.timeline({ paused: true, onUpdate: paint });
      // Keep #services' ivory background opaque while its inner layers depart so
      // the orange haircut stage beneath never ghosts through the transition.
      tl.to(clock, { percent: 100, duration: 100, ease: "none" }, 0)
        .fromTo(services.querySelector(".tool-stage"), { rotation: 0, xPercent: 0, opacity: 1 },
          { xPercent: 75, rotation: 19, opacity: 0, duration: 4.4, ease: "power2.in" }, 0)
        .fromTo(services.querySelectorAll("#rituals-heading,.ritual-list"), { yPercent: 0, opacity: 1 },
          { yPercent: -24, opacity: 0, duration: 3.6, ease: "power2.in" }, 0)
        .fromTo(services.querySelectorAll(".ritual-bar,.service-details"), { y: 0, opacity: 1 },
          { y: -28, opacity: 0, duration: 2.8, ease: "power2.in" }, 0)
        .fromTo(stage, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.1 }, 2.4)
        .fromTo(".artists-intro > span > *", { yPercent: 130 },
          { yPercent: 0, duration: 2.7, stagger: .52, ease: "power3.out" }, 2.6)
        .fromTo(".artists-intro i", { scale: 0, rotation: -45 }, { scale: 1, rotation: 0, duration: 2 }, 3.6)
        .to(".artists-intro > span > *", { yPercent: -135, stagger: .4, duration: 2, ease: "power2.in" }, 7.2)
        .to(".artists-intro i", { scale: 0, rotation: 45, duration: 1.6 }, 7.6)
        .fromTo(campaign, { autoAlpha: 0, yPercent: 9 },
          { autoAlpha: 1, yPercent: 0, duration: 3, ease: "power3.out" }, 9);
      paint();

      let previousHeight = innerHeight;
      let retain: number | undefined;
      const trigger = ScrollTrigger.create({
        trigger: root, pin: stage, animation: tl, start: "top top",
        end: () => "+=" + Math.round(stage.clientHeight * 3.2),
        scrub: .65, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: -1,
        onRefreshInit(self) {
          if (previousHeight !== innerHeight && self.progress >= .12 && self.progress < 1) retain = self.progress;
          previousHeight = innerHeight;
        },
        onRefresh(self) {
          stage.dataset.start = String(Math.round(self.start + (self.end - self.start) * stops[0] / 100));
          if (retain !== undefined) {
            const position = retain;
            retain = undefined;
            self.scroll(Math.round(self.start + (self.end - self.start) * position));
            tl.progress(position);
          }
          paint();
        },
      });
      navigate.current = dest => {
        const to = nextIndex(dest);
        const percent = dest === "skip" ? 100 : stops[to];
        const y = Math.round(trigger.start + (trigger.end - trigger.start) * percent / 100);
        const lenis = scroller.current;
        if (!lenis) { window.scrollTo(0, y); return; }
        requested = to;
        lenis.reset();
        lenis.scrollTo(y, {
          duration: .72 + .18 * Math.abs(to - current),
          easing: t => t * t * (3 - 2 * t),
          onComplete: () => { requested = null; },
        });
      };
      function interrupt() {
        if (requested === null) return;
        scroller.current?.reset();
        requested = null;
      }
      window.addEventListener("wheel", interrupt, { passive: true });
      window.addEventListener("touchstart", interrupt, { passive: true });
      return () => {
        interrupt();
        window.removeEventListener("wheel", interrupt);
        window.removeEventListener("touchstart", interrupt);
        delete root.dataset.pinned;
        delete stage.dataset.start;
        services.inert = campaign.inert = false;
      };
    }, root);

    const hash = () => {
      if (location.hash !== "#artists") return;
      ScrollTrigger.refresh();
      window.scrollTo(0, stage.dataset.start ? Number(stage.dataset.start) : root.getBoundingClientRect().top + scrollY);
    };
    const frame = requestAnimationFrame(hash);
    window.addEventListener("hashchange", hash);
    return () => {
      media.revert();
      cleanupImages();
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", hash);
    };
  }, { scope: chapter });
  return (dest: Destination) => navigate.current(dest);
}
