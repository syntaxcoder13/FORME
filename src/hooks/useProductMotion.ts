import { useLayoutEffect, useRef, type RefObject } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { poses } from "@/lib/services/productConfig";
import { services } from "@/lib/services/services";

export function useProductMotion(stage: RefObject<HTMLDivElement | null>, active: number, visible: boolean) {
  const last = useRef(0);
  const transition = useRef<gsap.core.Timeline | null>(null);
  const float = useRef<gsap.core.Timeline | null>(null);
  const pose = poses[services[active].id];

  useGSAP(() => {
    const root = stage.current!;
    const section = root.closest("section")!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      float.current = gsap.timeline({ paused: true, repeat: -1, yoyo: true,
        defaults: { duration: 4, ease: "sine.inOut" } })
        .to(".tool-float", { y: -9, rotation: 1 }, 0)
        .to(".tool-shadow", { scaleX: .87, scaleY: .77 }, 0);
      if (section.dataset.visible) float.current.play();
      return () => { float.current = null; };
    }, root);
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const target = root.querySelector(".tool-parallax")!;
      const move = (key: string) => gsap.quickTo(target, key, { duration: .72, ease: "power3.out" });
      const x = move("x"), y = move("y"), rx = move("rotationX"), ry = move("rotationY");
      const reset = () => { x(0); y(0); rx(0); ry(0); };
      const point = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !section.dataset.visible) return;
        const dx = event.clientX / window.innerWidth * 2 - 1;
        const dy = event.clientY / window.innerHeight * 2 - 1;
        x(dx * 14); y(dy * 10); rx(-dy * 2); ry(dx * 2.5);
      };
      section.addEventListener("pointermove", point);
      section.addEventListener("pointerleave", reset);
      return () => {
        section.removeEventListener("pointermove", point);
        section.removeEventListener("pointerleave", reset);
      };
    });
    return () => {
      mm.revert();
      transition.current?.kill();
      gsap.set(root.querySelectorAll(".tool-layer"), { clearProps: "opacity,visibility,transform" });
    };
  }, { scope: stage });

  // A single replaceable transition. Keep live poses when an interaction
  // interrupts it, without retaining every preview in the setup context.
  useLayoutEffect(() => {
    float.current?.timeScale(4 / pose.period).paused(!visible);
    const layers = Array.from(stage.current!.querySelectorAll<HTMLElement>(".tool-layer"));
    const previous = last.current;
    last.current = active;
    transition.current?.kill();
    const instant = !visible || previous === active || matchMedia("(prefers-reduced-motion: reduce)").matches;
    // If interrupted mid-wipe, keep the more visible tool as the outgoing one.
    const opacity = layers.map(layer => Number(gsap.getProperty(layer, "opacity")));
    const outgoing = opacity.indexOf(Math.max(...opacity));
    const direction = active > previous ? 1 : -1;
    const next = layers[active];
    const old = layers[outgoing];
    const rest = { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1 };
    for (const layer of layers) {
      if (layer !== old && layer !== next) gsap.set(layer, { autoAlpha: 0 });
    }
    if (instant) {
      if (old !== next) gsap.set(old, { autoAlpha: 0 });
      gsap.set(next, rest);
      return;
    }
    const tl = gsap.timeline({ defaults: { overwrite: "auto" } });
    transition.current = tl;
    if (outgoing !== active) {
      const exit = poses[services[outgoing].id];
      tl.to(old, { y: -56 * direction, rotation: exit.exitRotation * direction,
        scale: .88, autoAlpha: 0, duration: .32, ease: "power2.inOut" }, 0);
      if (opacity[active] < .01) gsap.set(next, { autoAlpha: 0, y: 66 * direction,
        x: pose.drift * direction, rotation: pose.entranceRotation * direction, scale: .88 });
    }
    const start = outgoing === active ? 0 : .12;
    tl.to(next, { autoAlpha: 1, ease: "power1.out", duration: .24 }, start)
      .to(next, { x: 0, y: 0, rotation: 0, scale: 1, duration: .63,
        ease: active === 3 ? "back.out(1.15)" : "power3.out" }, start);
    if (active === 0 || active === 6) {
      tl.to(next, { x: active === 0 ? 1.4 : -1, duration: .034, repeat: 3, yoyo: true }, start + .63);
    }
  }, [stage, active, visible, pose]);
}
