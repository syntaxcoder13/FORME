"use client";

import { artists } from "@/lib/artists/artists";
import { formatReadableDate, SALON_TIMEZONE } from "@/lib/booking/businessHours";
import { calculateBookingTotals, formatINR } from "@/lib/booking/pricing";
import type { BookingState, BookingStep } from "@/lib/booking/types";

export function BookingSummary({
  state,
  onEditStep,
}: {
  state: BookingState;
  onEditStep: (step: BookingStep) => void;
}) {
  const totals = calculateBookingTotals(state.selectedServiceIds);
  const chosenArtist = state.artistPreference === "specific" && state.selectedArtistId
    ? artists.find(a => a.id === state.selectedArtistId)
    : state.selectedSlot
      ? artists.find(a => a.id === state.selectedSlot?.assignedArtistId)
      : null;

  return (
    <aside className="bk-summary" aria-label="Appointment summary">
      <div className="bk-summary-inner">
        <header className="bk-summary-head">
          <span>YOUR APPOINTMENT</span>
          {totals.selected.length > 0 && (
            <span className="bk-summary-dur">{totals.formattedDuration}</span>
          )}
        </header>

        <div className="bk-summary-block">
          <div className="bk-summary-row-head">
            <h4>Services</h4>
            {totals.selected.length > 0 && (
              <button type="button" className="bk-link-btn" onClick={() => onEditStep(1)}>
                Edit
              </button>
            )}
          </div>
          {totals.selected.length === 0 ? (
            <p className="bk-summary-muted">No rituals selected yet.</p>
          ) : (
            <ul className="bk-summary-list">
              {totals.selected.map(service => (
                <li key={service.id}>
                  <span>{service.name}</span>
                  <span>From {formatINR(service.price)}</span>
                </li>
              ))}
            </ul>
          )}
          {state.lookPreference && (
            <p className="bk-summary-look">Look preference: {state.lookPreference}</p>
          )}
        </div>

        <div className="bk-summary-block">
          <div className="bk-summary-row-head">
            <h4>Artist</h4>
            {state.selectedServiceIds.length > 0 && (
              <button type="button" className="bk-link-btn" onClick={() => onEditStep(2)}>
                Edit
              </button>
            )}
          </div>
          <p className={chosenArtist || state.artistPreference === "any" ? "bk-summary-value" : "bk-summary-muted"}>
            {state.artistPreference === "any"
              ? chosenArtist
                ? `Any available (${chosenArtist.name})`
                : "Any available artist"
              : chosenArtist
                ? `${chosenArtist.name} — ${chosenArtist.role}`
                : "Choose an artist"}
          </p>
        </div>

        <div className="bk-summary-block">
          <div className="bk-summary-row-head">
            <h4>Date &amp; time</h4>
            {state.selectedServiceIds.length > 0 && state.selectedSlot && (
              <button type="button" className="bk-link-btn" onClick={() => onEditStep(3)}>
                Edit
              </button>
            )}
          </div>
          {state.selectedDate && state.selectedSlot ? (
            <div className="bk-summary-value">
              <div>{formatReadableDate(state.selectedDate)}</div>
              <div className="bk-summary-muted">
                {state.selectedSlot.label} – {state.selectedSlot.endLabel} ({SALON_TIMEZONE})
              </div>
            </div>
          ) : (
            <p className="bk-summary-muted">
              {state.selectedDate ? `${formatReadableDate(state.selectedDate)} · pick a time` : "Not selected yet."}
            </p>
          )}
        </div>

        {state.customer.fullName && (
          <div className="bk-summary-block">
            <div className="bk-summary-row-head">
              <h4>Guest</h4>
              <button type="button" className="bk-link-btn" onClick={() => onEditStep(4)}>
                Edit
              </button>
            </div>
            <p className="bk-summary-value">{state.customer.fullName}</p>
            {state.customer.phone && <p className="bk-summary-muted">{state.customer.phone}</p>}
          </div>
        )}

        <footer className="bk-summary-total">
          <div>
            <span>Estimated total</span>
            <small>Demo prices · Membership benefits not auto-applied</small>
          </div>
          <strong aria-live="polite">{totals.formattedPrice}</strong>
        </footer>
        <p className="bk-summary-preview">Preview mode — reservations are not live yet.</p>
      </div>
    </aside>
  );
}
