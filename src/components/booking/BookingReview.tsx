"use client";

import { useRef, useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { artists } from "@/lib/artists/artists";
import { formatReadableDate, SALON_TIMEZONE } from "@/lib/booking/businessHours";
import { calculateBookingTotals, formatINR } from "@/lib/booking/pricing";
import type { BookingState, BookingStep, BookingSubmissionPayload } from "@/lib/booking/types";
import { BookingPreview } from "./BookingPreview";

export function BookingReview({
  state,
  onEditStep,
  onBack,
  onReset,
  onSubmitBooking,
  headingRef,
}: {
  state: BookingState;
  onEditStep: (step: BookingStep) => void;
  onBack: () => void;
  onReset: () => void;
  onSubmitBooking?: (payload: BookingSubmissionPayload) => Promise<void> | void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const lockRef = useRef(false);

  const totals = calculateBookingTotals(state.selectedServiceIds);
  const resolvedArtistId = state.artistPreference === "specific" && state.selectedArtistId
    ? state.selectedArtistId
    : state.selectedSlot?.assignedArtistId ?? null;
  const artist = resolvedArtistId ? artists.find(a => a.id === resolvedArtistId) : null;

  async function handleConfirm() {
    if (lockRef.current || submitting || !state.selectedSlot) return;
    lockRef.current = true;
    setSubmitting(true);

    const payload: BookingSubmissionPayload = {
      serviceIds: state.selectedServiceIds,
      artistId: state.artistPreference === "specific" && state.selectedArtistId
        ? state.selectedArtistId
        : (state.selectedSlot.assignedArtistId ?? ""),
      artistPreference: state.artistPreference,
      startTime: state.selectedSlot.startTimeIso,
      timezone: SALON_TIMEZONE,
      lookPreference: state.lookPreference ?? undefined,
      customer: {
        fullName: state.customer.fullName.trim(),
        phone: state.customer.phone.trim(),
        email: state.customer.email.trim(),
        notes: state.customer.notes.trim(),
      },
    };

    try {
      if (onSubmitBooking) {
        await onSubmitBooking(payload);
      } else {
        setPreviewNotice(
          "Your appointment preview is ready. Online booking is not connected to a live studio calendar yet, so no reservation has been placed.",
        );
      }
    } finally {
      setSubmitting(false);
      lockRef.current = false;
    }
  }

  return (
    <div className="bk-step-pane" data-step="review">
      <h3 ref={headingRef} tabIndex={-1} className="bk-step-title">
        Review your <em>appointment.</em>
      </h3>
      <p className="bk-step-sub">Double-check every detail before finishing your booking preview.</p>

      <BookingPreview message={previewNotice ?? undefined} />

      <dl className="bk-review-list">
        <div className="bk-review-row">
          <div>
            <dt>Services</dt>
            <dd>
              <ul>
                {totals.selected.map(service => (
                  <li key={service.id}>
                    <span>{service.name} ({service.duration})</span>
                    <span>From {formatINR(service.price)}</span>
                  </li>
                ))}
              </ul>
              {state.lookPreference && (
                <p className="bk-review-extra">Look preference: {state.lookPreference}</p>
              )}
            </dd>
          </div>
          <button type="button" className="bk-link-btn" onClick={() => onEditStep(1)}>Edit</button>
        </div>

        <div className="bk-review-row">
          <div>
            <dt>Artist</dt>
            <dd>
              <strong>{artist?.name ?? "To be assigned"}</strong>
              <span className="bk-review-extra">
                {state.artistPreference === "any" ? "Any available compatible artist" : artist?.role}
              </span>
            </dd>
          </div>
          <button type="button" className="bk-link-btn" onClick={() => onEditStep(2)}>Edit</button>
        </div>

        <div className="bk-review-row">
          <div>
            <dt>Date &amp; time</dt>
            <dd>
              <strong>{state.selectedDate ? formatReadableDate(state.selectedDate) : "—"}</strong>
              <span className="bk-review-extra">
                {state.selectedSlot
                  ? `${state.selectedSlot.label} – ${state.selectedSlot.endLabel} (${totals.formattedDuration}, ${SALON_TIMEZONE})`
                  : "—"}
              </span>
            </dd>
          </div>
          <button type="button" className="bk-link-btn" onClick={() => onEditStep(3)}>Edit</button>
        </div>

        <div className="bk-review-row">
          <div>
            <dt>Guest details</dt>
            <dd>
              <strong>{state.customer.fullName}</strong>
              <span className="bk-review-extra">{state.customer.phone}</span>
              {state.customer.email && (
                <span className="bk-review-extra">{state.customer.email}</span>
              )}
              {state.customer.notes && (
                <span className="bk-review-extra">Note: {state.customer.notes}</span>
              )}
            </dd>
          </div>
          <button type="button" className="bk-link-btn" onClick={onBack}>Edit</button>
        </div>

        <div className="bk-review-row bk-review-total">
          <div>
            <dt>Estimated amount payable</dt>
            <dd>
              <strong>{totals.formattedPrice}</strong>
              <span className="bk-review-extra">
                {totals.formattedDuration} total · Pay at studio (demo pricing)
              </span>
            </dd>
          </div>
        </div>
      </dl>

      <div className="bk-actions">
        <button type="button" className="bk-ghost" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden />
          <span>Edit details</span>
        </button>
        <div className="bk-actions-right">
          <button type="button" className="bk-secondary" onClick={onReset}>
            <RotateCcw size={15} aria-hidden />
            <span>Start over</span>
          </button>
          <button
            type="button"
            className="bk-primary"
            disabled={submitting}
            onClick={handleConfirm}
          >
            <span>{submitting ? "Checking…" : onSubmitBooking ? "Request appointment" : "Preview ready"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
