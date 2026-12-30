"use client";

import { ArrowUpRight, Fingerprint } from "lucide-react";
import Image from "next/image";
import { useOptionalBooking } from "@/context/BookingContext";
import { booking, stages } from "@/lib/transformation/stages";

function StageTypography() {
  return (
    <>
      <div className="look-index" aria-hidden="true">
        <div className="number-window">
          {stages.map((stage, i) => <span key={stage.file}>0{i + 1}</span>)}
        </div>
        <span className="total-looks">/ 05</span>
      </div>
      <div className="look-info">
        {[...stages, booking].map(({ title, copy }) => (
          <div className="look-caption" key={title}>
            <h3>{title}</h3>
            <p>{copy}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Progress() {
  return (
    <div className="look-progress" role="group" aria-label="Haircut comparison">
      <button type="button" className="show-before" aria-controls="haircut">Before</button>
      <div className="progress-track" role="progressbar" aria-label="Haircut progress"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={100}>
        {stages.map(stage => <i key={stage.file} />)}
        <div className="progress-thumb" />
      </div>
      <button type="button" className="show-after" aria-controls="haircut">After</button>
    </div>
  );
}

export function TransformationSection() {
  const bookingCtx = useOptionalBooking();
  return (
    <>
      <div className="makeover-labels">
        <span>03 / THE MAKEOVER</span>
        <span className="wordmark">FORME®</span>
      </div>
      <div className="customer">
        <div className="customer-camera">
          <canvas id="haircut" role="img" aria-label="Customer in a barber chair" />
          <p className="portrait-unavailable" role="status">Haircut preview unavailable.</p>
          <noscript>
            <Image src="/images/transformation/05-final.png" width={1254} height={1254}
              unoptimized alt="Customer with a styled quiff and low skin fade" />
          </noscript>
          <i className="finish-star" aria-hidden="true" />
          <i className="finish-star" aria-hidden="true" />
          <i className="finish-star" aria-hidden="true" />
        </div>
      </div>
      <StageTypography />
      <Progress />
      <div className="comparison">
        <button type="button" className="compare-look" aria-pressed="false"
          aria-controls="haircut" aria-describedby="comparison-help">
          <Fingerprint aria-hidden="true" strokeWidth={1.6} />
          <span>Hold to see before</span>
        </button>
        <span id="comparison-help" className="sr-only">
          Hold Space to compare. Press Enter to toggle or choose Before and After.
        </span>
      </div>
      <div className="look-cta">
        <div className="look-cta-reveal">
          <button
            className="book-look"
            type="button"
            onClick={() => bookingCtx?.openBooking({
              serviceIds: ["haircut"],
              look: "The Modern Quiff",
              source: "transformation",
            })}
          >
            Book this look <ArrowUpRight aria-hidden="true" size="1.15em" />
          </button>
        </div>
      </div>
    </>
  );
}
