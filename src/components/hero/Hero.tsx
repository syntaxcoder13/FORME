"use client";

import { useRef } from "react";
import { useHeroAnimation } from "@/hooks/useHeroAnimation";
import { useMouseParallax } from "@/hooks/useMouseParallax";
import { Navbar } from "../layout/Navbar";
import { BarberCharacter } from "./BarberCharacter";
import { HeroContent } from "./HeroContent";
import { HeroTypography } from "./HeroTypography";
import { RotatingBadge } from "./RotatingBadge";
import { ScrollIndicator } from "./ScrollIndicator";

export function Hero() {
  const stage = useRef<HTMLElement>(null);
  useHeroAnimation(stage);
  useMouseParallax(stage);

  return (
    <section ref={stage} id="home" className="hero relative isolate overflow-clip" aria-labelledby="brand">
      <div className="nav-departure relative z-10"><Navbar /></div>
      <HeroTypography />
      <BarberCharacter />
      <HeroContent />
      <RotatingBadge />
      <ScrollIndicator />
    </section>
  );
}
