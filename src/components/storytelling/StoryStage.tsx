"use client";

import { useRef } from "react";
import { useStoryTimeline } from "@/hooks/useStoryTimeline";
import { Hero } from "../hero/Hero";
import { PrecisionSection } from "./PrecisionSection";
import { TransformationIntro } from "./TransformationIntro";
import { ServicesSection, type ServiceControls } from "../services/ServicesSection";

export function StoryStage() {
  const stage = useRef<HTMLDivElement>(null);
  const services = useRef<ServiceControls>(null);
  useStoryTimeline(stage, services);
  return (
    <div className="story" ref={stage}>
      <Hero />
      <PrecisionSection />
      <TransformationIntro />
      <ServicesSection controls={services} />
      <div className="chrome-sweep" aria-hidden="true" />
    </div>
  );
}
