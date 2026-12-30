import type {RefObject} from "react";
import {gsap, ScrollTrigger, useGSAP} from "@/lib/gsap";

export function useMembershipEntrance(root:RefObject<HTMLDivElement | null>) {
  useGSAP(() => {
    const chapter = root.current!;
    const section = chapter.querySelector<HTMLElement>("#membership")!;
    const media = gsap.matchMedia();
    const frame = document.querySelector<HTMLElement>('#studio [data-room="chair-closeup"] .studio-frame')!;
    const finale = document.querySelector<HTMLElement>("#studio .studio-finale")!;
    const after = () => chapter.offsetHeight - section.offsetHeight;
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Sticky travel is reserved by the chapter's trailing spacer on desktop.
      // On phones the exact same sequence runs during the natural scroll in.
      const tl = gsap.timeline({paused:true,defaults:{ease:"power2.out"}});
      tl.fromTo(finale,{opacity:1},{opacity:0,duration:26,ease:"power1.in"},0)
        .fromTo(frame,{scale:1,borderRadius:"0px"},{scale:.951,borderRadius:"48px",duration:32,ease:"power1.inOut"},0)
        .fromTo(".club-bar",{opacity:0},{opacity:1,duration:10},1)
        .fromTo(".club-intro h2 span",{yPercent:110},{yPercent:0,duration:14},4)
        .fromTo(".club-intro p",{y:18,opacity:0},{y:0,opacity:1,duration:9,stagger:2.5},10)
        .fromTo(".club-stack",{y:160,scale:.82,rotationX:24,opacity:0},
          {y:()=>-innerHeight*(innerWidth > innerHeight ? .035 : .008),scale:1,rotationX:0,opacity:1,duration:20,ease:"power3.out"},20)
        .to(".club-stack",{y:0,duration:18,ease:"power1.inOut"},40)
        .fromTo(".club-deck",{"--spread":0},{"--spread":1,duration:26,ease:"power2.inOut"},39)
        .fromTo(".club-shadow",{opacity:0},{opacity:1,duration:23},44)
        .fromTo(".club-deck",{"--settle":0},{"--settle":1,duration:12},61)
        .fromTo(".club-light",{ "--glide":"-100%" },{ "--glide":"100%",duration:15,ease:"power1.inOut" },65)
        .fromTo(".club-selector",{y:14,opacity:0},{y:0,opacity:1,duration:12},67)
        .fromTo(".club-offer",{y:30,opacity:0},{y:0,opacity:1,duration:20},80)
        .fromTo(".club-selector",{pointerEvents:"none"},{pointerEvents:"auto",duration:.01},72)
        .fromTo(".club-offer",{pointerEvents:"none"},{pointerEvents:"auto",duration:.01},85);
      // Follow the shorter portrait chair photograph up the screen as the
      // booking copy fades. Return to natural flow without a phone pin.
      tl.fromTo(frame,{yPercent:0},{yPercent:()=>innerHeight>=innerWidth ? 36 : 0,
        duration:23,ease:"power1.inOut"},23)
        .fromTo(section,{y:0},{y:()=>innerHeight>=innerWidth ? -innerHeight*.28 : 0,
        duration:31,ease:"power1.inOut"},9)
        .to(section,{y:0,duration:58,ease:"power1.inOut"},40);
      let width = innerWidth, height = innerHeight;
      let saved: number | null = null;
      let pending = 0;
      const resized = () => width !== innerWidth || height !== innerHeight;
      const trigger = ScrollTrigger.create({
        trigger:chapter,animation:tl,start:"top bottom",end:()=>"+="+(innerHeight + after()),
        invalidateOnRefresh:true,refreshPriority:-3,scrub:.45,
        onRefresh(self) {
          section.dataset.start = String(Math.round(self.start));
          section.dataset.end = String(Math.round(self.end));
          if (resized() && saved !== null) {
            const progress = saved;
            cancelAnimationFrame(pending);
            pending = requestAnimationFrame(() => {
              width = innerWidth;
              height = innerHeight;
              // Re-measure after upstream chapters change their pin spacers.
              if (Math.abs(chapter.getBoundingClientRect().top + scrollY - height - self.start) > 1) {
                ScrollTrigger.refresh();
              }
              self.scroll(Math.round(self.start + progress * (self.end - self.start)));
              ScrollTrigger.update();
              tl.progress(Math.min(1,progress));
            });
          } else {
            width = innerWidth;
            height = innerHeight;
          }
        },
      });
      function remember() {
        if (resized()) return;
        saved = scrollY > trigger.start + 2 ? (scrollY-trigger.start)/(trigger.end-trigger.start) : null;
      }
      window.addEventListener("scroll",remember,{passive:true});
      function reveal(e:FocusEvent) {
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible") && trigger.progress < .99) {
          trigger.scroll(Math.round(trigger.end));
          tl.progress(1);
        }
      }
      section.addEventListener("focusin",reveal);
      return () => {
        cancelAnimationFrame(pending);
        window.removeEventListener("scroll",remember);
        section.removeEventListener("focusin",reveal);
        delete section.dataset.start;
        delete section.dataset.end;
      };
    },chapter);

    media.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const box = chapter.querySelector<HTMLElement>(".club-magnet")!;
      const button = box.querySelector("button")!;
      const opts = {duration:.38,ease:"power3.out"};
      const x = gsap.quickTo(button,"x",opts), y = gsap.quickTo(button,"y",opts);
      const ac = new AbortController();
      let rect:DOMRect | undefined;
      box.addEventListener("pointermove",e => {
        if (e.pointerType !== "mouse") return;
        rect ??= box.getBoundingClientRect();
        x(13*((e.clientX-rect.left)/rect.width-.5));
        y(9*((e.clientY-rect.top)/rect.height-.5));
      },{signal:ac.signal});
      box.addEventListener("pointerleave",() => {rect=undefined; x(0); y(0);},{signal:ac.signal});
      return () => ac.abort();
    });
    function visit() {
      if (location.hash !== "#membership") return;
      ScrollTrigger.refresh();
      window.scrollTo(0, Number(section.dataset.end) || chapter.getBoundingClientRect().top + scrollY);
    }
    const raf = requestAnimationFrame(visit);
    window.addEventListener("hashchange",visit);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange",visit);
      media.revert();
    };
  },{scope:root});
}
