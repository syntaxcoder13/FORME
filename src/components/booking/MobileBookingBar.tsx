"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { calculateBookingTotals } from "@/lib/booking/pricing";
import type { BookingState, BookingStep } from "@/lib/booking/types";
import { BookingSummary } from "./BookingSummary";

export function MobileBookingBar({
  state,
  canContinue,
  continueLabel,
  onContinue,
  onEditStep,
}: {
  state: BookingState;
  canContinue: boolean;
  continueLabel: string;
  onContinue: () => void;
  onEditStep: (step: BookingStep) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const totals = calculateBookingTotals(state.selectedServiceIds);

  return (
    <div className="bk-mobile-bar" data-expanded={expanded || undefined}>
      {expanded && (
        <div className="bk-mobile-sheet" data-lenis-prevent="" role="region" aria-label="Appointment summary">
          <BookingSummary
            state={state}
            onEditStep={step => {
              setExpanded(false);
              onEditStep(step);
            }}
          />
        </div>
      )}
      <div className="bk-mobile-row">
        <button
          type="button"
          className="bk-mobile-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded(open => !open)}
        >
          <span>
            <strong>{totals.selected.length > 0 ? totals.formattedPrice : "₹0"}</strong>
            <span> · {totals.selected.length > 0 ? totals.formattedDuration : "0 min"}</span>
          </span>
          {expanded ? <ChevronDown size={16} aria-hidden /> : <ChevronUp size={16} aria-hidden />}
        </button>
        {!state.reviewMode && (
          <button
            type="button"
            className="bk-mobile-cta"
            disabled={!canContinue}
            onClick={onContinue}
          >
            <span>{continueLabel}</span>
            <ArrowUpRight size={16} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
