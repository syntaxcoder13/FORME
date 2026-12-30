"use client";

import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { artists } from "@/lib/artists/artists";
import { groupSlotsByPeriod, SLOT_GROUPS } from "@/lib/booking/availability";
import { formatReadableDate } from "@/lib/booking/businessHours";
import type { ArtistPreference, TimeSlot } from "@/lib/booking/types";
import { BookingCalendar } from "./BookingCalendar";

export function TimeSlotPicker({
  selectedDate,
  selectedSlot,
  artistPreference,
  slots,
  loading,
  error,
  closedReason,
  onSelectDate,
  onSelectSlot,
  onRetry,
  onBack,
  onContinue,
  headingRef,
}: {
  selectedDate: string | null;
  selectedSlot: TimeSlot | null;
  artistPreference: ArtistPreference;
  slots: TimeSlot[];
  loading: boolean;
  error: string | null;
  closedReason?: string;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: TimeSlot) => void;
  onRetry: () => void;
  onBack: () => void;
  onContinue: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const grouped = groupSlotsByPeriod(slots);
  const artistName = (id: string) => artists.find(a => a.id === id)?.name ?? id;

  return (
    <div className="bk-step-pane" data-step="3">
      <h3 ref={headingRef} tabIndex={-1} className="bk-step-title">
        Make time for <em>yourself.</em>
      </h3>
      <p className="bk-step-sub">
        Pick a date and preferred start time. Preview availability updates to fit your total ritual duration.
      </p>

      <div className="bk-datetime-grid">
        <BookingCalendar selectedDate={selectedDate} onSelectDate={onSelectDate} />

        <div className="bk-slots-panel">
          <div className="bk-slots-head">
            <h4>{selectedDate ? formatReadableDate(selectedDate) : "Select a date"}</h4>
            <span className="bk-preview-pill">Preview schedule</span>
          </div>

          {!selectedDate ? (
            <p className="bk-slots-empty">Choose an available date from the calendar to view times.</p>
          ) : loading ? (
            <div className="bk-slots-loading" role="status" aria-live="polite">
              <span>Checking preview times…</span>
              <div className="bk-skeleton-row" aria-hidden="true">
                <i /><i /><i /><i /><i /><i />
              </div>
            </div>
          ) : error ? (
            <div className="bk-empty-box" role="alert">
              <p>{error}</p>
              <button type="button" className="bk-secondary" onClick={onRetry}>
                <RefreshCw size={15} aria-hidden />
                <span>Retry</span>
              </button>
            </div>
          ) : closedReason || slots.length === 0 ? (
            <div className="bk-empty-box">
              <p>
                {closedReason ?? "No preview time slots remain for this date and ritual duration. Please choose another date."}
              </p>
            </div>
          ) : (
            <div className="bk-slot-groups" role="group" aria-label="Available time slots">
              {SLOT_GROUPS.map(group => {
                const list = grouped[group];
                if (list.length === 0) return null;
                return (
                  <div key={group} className="bk-slot-group">
                    <h5>{group}</h5>
                    <div className="bk-slot-grid">
                      {list.map(slot => {
                        const active = selectedSlot?.id === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            className="bk-slot-btn"
                            data-selected={active || undefined}
                            aria-pressed={active}
                            onClick={() => onSelectSlot(slot)}
                          >
                            <span>{slot.label}</span>
                            {artistPreference === "any" && (
                              <small>{artistName(slot.assignedArtistId)}</small>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="bk-actions">
        <button type="button" className="bk-ghost" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden />
          <span>Back</span>
        </button>
        <button
          type="button"
          className="bk-primary"
          disabled={!selectedDate || !selectedSlot}
          onClick={onContinue}
        >
          <span>Your details</span>
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
