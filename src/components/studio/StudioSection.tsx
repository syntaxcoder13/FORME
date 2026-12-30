"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useStudioTimeline } from "@/hooks/useStudioTimeline";
import { sceneNumber, scenes } from "@/lib/studio/studioConfig";
import { StudioIntro, StudioBooking, type StudioBookingProps } from "./StudioOverlay";
import { StudioProgress } from "./StudioProgress";

export function StudioSection(props: StudioBookingProps = {}) {
  const root = useRef<HTMLDivElement>(null);
  const jump = useStudioTimeline(root);
  return (
    <div className="studio-chapter" ref={root}>
      <section className="studio" id="studio" aria-label="The studio" tabIndex={-1}>
        <StudioIntro />
        {scenes.map((scene, i) => (
          <figure key={scene.id} className="studio-scene" data-room={scene.id}
            style={{ "--focus": scene.desktop.join("% ") + "%", "--mobile-focus": scene.mobile.join("% ") + "%" } as CSSProperties}>
            <div className="studio-frame">
              <div className="studio-camera">
                <Image className="studio-image" unoptimized src={scene.path.replace(".png", ".webp")}
                  alt={scene.alt} width={i < 2 ? 1672 : 1671} height={941} loading="lazy"
                  data-original={scene.path} onError={event => {
                    const image = event.currentTarget;
                    if (image.getAttribute("src") !== scene.path) image.src = scene.path;
                    else image.dataset.unavailable = "true";
                  }} />
              </div>
            </div>
            {i < 4 && <figcaption className="studio-caption">
              <span className="studio-line"><span className="studio-number">{sceneNumber(i)}</span></span>
              <div className="studio-line"><h3>{scene.title}</h3></div>
              <div className="studio-line"><p>{scene.description}</p></div>
            </figcaption>}
          </figure>
        ))}
        <StudioProgress jump={jump} />
        <StudioBooking {...props} />
      </section>
    </div>
  );
}
