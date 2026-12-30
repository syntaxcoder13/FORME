"use client";

import { Check } from "lucide-react";
import type { BookingStep } from "@/lib/booking/types";

const STEPS: Array<{ step: BookingStep; num: string; label: string }> = [
  { step: 1, num: "01", label: "Service" },
  { step: 2, num: "02", label: "Artist" },
  { step: 3, num: "03", label: "Date & Time" },
  { step: 4, num: "04", label: "Confirm" },
];

export function BookingStepper({
  currentStep,
  maxReachedStep,
  canReach,
  onSelect,
}: {
  currentStep: BookingStep;
  maxReachedStep: BookingStep;
  canReach: (step: BookingStep) => boolean;
  onSelect: (step: BookingStep) => void;
}) {
  const fillRatio = (currentStep - 1) / (STEPS.length - 1);

  return (
    <nav className="bk-stepper" aria-label="Booking steps">
      <div className="bk-stepper-line" aria-hidden="true">
        <span
          className="bk-stepper-fill"
          style={{ transform: `scaleX(${fillRatio})` }}
        />
      </div>
      <ol>
        {STEPS.map(({ step, num, label }) => {
          const isCurrent = currentStep === step;
          const isDone = step < currentStep || (step <= maxReachedStep && step < 4 && step !== currentStep && canReach((step + 1) as BookingStep));
          const enabled = step === 1 || step <= maxReachedStep || canReach(step);
          return (
            <li key={step}>
              <button
                type="button"
                className="bk-step-btn"
                data-active={isCurrent || undefined}
                data-done={isDone || undefined}
                aria-current={isCurrent ? "step" : undefined}
                disabled={!enabled}
                onClick={() => { if (enabled) onSelect(step); }}
              >
                <span className="bk-step-dot" aria-hidden="true">
                  {isDone ? <Check size={14} strokeWidth={2.5} /> : num}
                </span>
                <span className="bk-step-text">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
