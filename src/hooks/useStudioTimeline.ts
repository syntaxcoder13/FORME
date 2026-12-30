import { useRef, type RefObject } from "react";
import { useScroller } from "@/components/providers/SmoothScrollProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scenes, handoff, studioDistance } from "@/lib/studio/studioConfig";
import { studioRenderer } from "@/lib/studio/render";
import { artists as profiles } from "@/lib/artists/artists";

function preload(stage: HTMLElement, repaint: () => void) {
  const abort = new AbortController();
  const images = Array.from(stage.querySelectorAll<HTMLImageElement>(".studio-image"));
  let started = false;
  async function decode(image: HTMLImageElement) {
    try {
      await image.decode?.();
      if (!image.naturalWidth || abort.signal.aborted) return;
      if (image.closest('[data-room="chair-closeup"]')) {
        // Reuse the decoded source for the extended wall on ultrawide screens.
        stage.style.setProperty("--chair-wall", `url("${image.currentSrc}")`);
      }
      image.dataset.decoded = "true";
      repaint();
      if (images.every(img => img.dataset.decoded)) {
        stage.dataset.loaded = "true";
        // Image geometry is reserved in CSS. Only refresh if the pin changed size.
        const spacer = stage.parentElement;
        if (spacer?.classList.contains("pin-spacer") && spacer.clientWidth !== stage.clientWidth) ScrollTrigger.refresh();
      }
    } catch {
      // The image's error handler retries the original; 'load' decodes that version.
    }
  }
  function load() {
    if (started) return;
    started = true;
    observer.disconnect();
    images.forEach(img => {
      img.addEventListener("load", () => void decode(img), { signal: abort.signal });
      img.loading = "eager";
      if (img.complete) void decode(img);
    });
  }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) load();
  }, { rootMargin: "300% 0px" });
  observer.observe(stage);
  const anchor = document.querySelector('a[href="#studio"]');
  anchor?.addEventListener("click", load, { signal: abort.signal });
  return { load, destroy() { observer.disconnect(); abort.abort(); } };
}

export function useStudioTimeline(root: RefObject<HTMLDivElement | null>) {
  const scroller = useScroller();
  const seek = useRef<(index: number) => void>(() => {});
  useGSAP(() => {
    const chapter = root.current!;
    const stage = chapter.querySelector<HTMLElement>("#studio")!;
    const artists = document.getElementById("artists")!;
    let redraw = () => {};
    const cache = preload(stage, () => redraw());
    let size = [innerWidth, innerHeight];
    let position: number | null = null;
    // The Studio is no longer the bottom of the page. Leave resize recovery
    // to the following section once the chair has scrolled past its stop.
    function trackDeparture() {
      if (!resized() && scrollY > Number(stage.dataset.end) + 2) position = null;
    }
    window.addEventListener("scroll",trackDeparture,{passive:true});
    let restoreFrame = 0;
    const resized = () => size[0] !== innerWidth || size[1] !== innerHeight;
    const media = gsap.matchMedia();
    media.add({
      desktop: "(min-width: 900px) and (min-height: 640px) and (orientation: landscape)",
      motion: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
    }, context => {
      if (context.conditions!.reduced) {
        position = null;
        return;
      }
      const overlap = context.conditions!.desktop ? handoff : 0;
      chapter.dataset.walkthrough = overlap ? "overlap" : "flow";
      const renderer = studioRenderer(stage);
      const clock = { percent: -overlap };
      let previous = -100;
      function paint() {
        const p = clock.percent;
        if (p === previous) return;
        previous = p;
        if (overlap) {
          const lift = gsap.utils.clamp(0, 1, (p + overlap) / overlap);
          stage.style.visibility = lift ? "visible" : "hidden";
          stage.inert = lift < .98;
          artists.inert = lift > .035;
          if (stage.dataset.focusRequested && !stage.inert) {
            delete stage.dataset.focusRequested;
            stage.focus({ preventScroll: true });
          }
        }
        renderer.draw(Math.max(p,0));
      }
      redraw = () => { previous = -100; paint(); };

      const at = (percent: number) => percent + overlap;
      const tl = gsap.timeline({ paused: true, onUpdate: paint, defaults: { ease: "power2.inOut" } });
      tl.to(clock, { percent: 100, duration: at(100), ease: "none" }, 0);
      if (overlap) {
        tl.fromTo(artists.querySelectorAll(".artist-actions, .artist-foot"),
          { opacity: 1 }, { opacity: 0, duration: 3 }, 0)
          .fromTo(artists.querySelectorAll(".artist-panel, .artist-bar"),
            { opacity: 1 }, { opacity: 0, duration: 6.8 }, .3)
          .fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 4.2 }, 0)
          .fromTo(stage, { backgroundColor: profiles[3].background }, { backgroundColor: "#fff6e9", duration: 5.8 }, 2.2)
          .fromTo(".studio-intro, .studio-frame", { opacity: 0 }, { opacity: 1, duration: 4.4 }, 3.2)
          .fromTo(".studio-intro h2 .studio-line > *", { yPercent: 115 },
            { yPercent: 0, duration: 4.7, stagger: .6, ease: "power3.out" }, 4.6);
      }
      tl.to(".studio-intro h2 .studio-line", {
        xPercent: (i: number) => i ? 105 : -105, opacity: 0, duration: 3.6,
      }, at(3.45))
        .to(".studio-intro header, .door-cue", { opacity: 0, duration: 2.8 }, at(4.2))
        .fromTo(".seat-kicker .studio-number", { yPercent: 125 }, { yPercent: 0, duration: 2 }, at(86))
        .fromTo(".seat-kicker i", { scale: 0, rotation: -38 }, { scale: 1, rotation: 0, duration: 2 }, at(86.9))
        .fromTo(".studio-finale h3 .studio-line > *", { yPercent: 127 },
          { yPercent: 0, duration: 3, stagger: .85, ease: "power3.out" }, at(87.6))
        .fromTo(".studio-finale p", { yPercent: 125 }, { yPercent: 0, duration: 2.2 }, at(90.6))
        .fromTo(".seat-target", { yPercent: 145 }, { yPercent: 0, duration: 2.65, ease: "power3.out" }, at(92));
      paint();

      let refreshing = false;
      const trigger = ScrollTrigger.create({
        trigger: chapter, pin: stage, animation: tl, start: "top top",
        end: () => "+=" + Math.round(stage.clientHeight * studioDistance(innerWidth) * at(100) / 100),
        scrub: .7, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: -2,
        onRefreshInit() { refreshing = true; },
        onRefresh(self) {
          refreshing = false;
          renderer.measure();
          stage.dataset.start = String(Math.round(self.start + (self.end - self.start) * overlap / at(100)));
          stage.dataset.end = String(Math.round(self.end));
          if (resized() && position !== null) {
            // Refresh restores the old scroll offset after rebuilding the spacers.
            // Reapply the logical scene only once those new bounds are in place.
            cancelAnimationFrame(restoreFrame);
            restoreFrame = requestAnimationFrame(() => {
              size = [innerWidth, innerHeight];
              if (position === null) return;
              const fraction = at(position) / at(100);
              // The natural-height mobile service list can resize its spacer
              // in its own refresh callback, after our position was measured.
              if (Math.abs(chapter.getBoundingClientRect().top + scrollY - self.start) > 1) {
                ScrollTrigger.refresh();
              }
              self.scroll(Math.round(self.start + (self.end - self.start) * fraction));
              tl.progress(fraction);
              ScrollTrigger.update();
            });
          } else {
            size = [innerWidth, innerHeight];
          }
          redraw();
        },
        onUpdate(self) {
          if (!resized() && !refreshing) {
            position = self.progress > 0 ? Math.max(0, self.progress * at(100) - overlap) : null;
          }
          if (self.progress > 0) cache.load();
        },
      });

      seek.current = index => {
        const y = Math.round(trigger.start + (trigger.end - trigger.start) * at(scenes[index].stop) / at(100));
        const lenis = scroller.current;
        if (!lenis) return window.scrollTo(0, y);
        lenis.reset();
        lenis.scrollTo(y, { duration: .95 });
      };
      return () => {
        cancelAnimationFrame(restoreFrame);
        redraw = () => {};
        renderer.clear();
        stage.style.removeProperty("visibility");
        artists.inert = stage.inert = false;
        delete stage.dataset.start;
        delete stage.dataset.end;
        delete chapter.dataset.walkthrough;
      };
    }, chapter);

    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const box = stage.querySelector<HTMLElement>(".seat-target")!;
      const button = box.querySelector("button")!;
      const settings = { duration: .45, ease: "power3.out" };
      const x = gsap.quickTo(button, "x", settings);
      const y = gsap.quickTo(button, "y", settings);
      const listeners = new AbortController();
      box.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse") return;
        const rect = box.getBoundingClientRect();
        x(12 * ((e.clientX - rect.left) / rect.width - .5));
        y(8 * ((e.clientY - rect.top) / rect.height - .5));
      }, { signal: listeners.signal });
      box.addEventListener("pointerleave", () => { x(0); y(0); }, { signal: listeners.signal });
      return () => listeners.abort();
    });

    function followHash() {
      if (location.hash !== "#studio") return;
      cache.load();
      ScrollTrigger.refresh();
      window.scrollTo(0, stage.dataset.start ? Number(stage.dataset.start) : chapter.getBoundingClientRect().top + scrollY);
    }
    const storageKey = "forme.studio.position";
    function remember() {
      try {
        // The last artist and the start of the handoff share a scroll offset.
        // Only a visitor who reached the arch owns a Studio reload position.
        const start = Number(stage.dataset.start);
        const end = Number(stage.dataset.end);
        if (scrollY >= start && scrollY <= end + 1 && end > start) {
          const percent = Math.min(100, 100 * (scrollY - start) / (end - start));
          sessionStorage.setItem(storageKey, JSON.stringify({ url: location.href, position: percent }));
        } else sessionStorage.removeItem(storageKey);
      } catch { /* Storage is optional in private browsing. */ }
    }
    const frame = requestAnimationFrame(() => {
      const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
        // Keep the value through a Strict Mode remount. Pagehide updates or
        // clears it on every departure, and only a reload can consume it.
        if (entry?.type === "reload" && stage.dataset.start && saved?.url === location.href &&
            Number.isFinite(saved.position) && saved.position >= 0 && saved.position <= 100) {
          cache.load();
          ScrollTrigger.refresh();
          const start = Number(stage.dataset.start);
          window.scrollTo(0, Math.round(start + (Number(stage.dataset.end) - start) * saved.position / 100));
          return;
        }
      } catch { /* Fall back to the URL if storage is unavailable. */ }
      followHash();
    });
    window.addEventListener("pagehide", remember);
    window.addEventListener("hashchange", followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pagehide", remember);
      window.removeEventListener("scroll", trackDeparture);
      window.removeEventListener("hashchange", followHash);
      media.revert();
      cache.destroy();
    };
  }, { scope: root });
  return (index: number) => seek.current(index);
}
