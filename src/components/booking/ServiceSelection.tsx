"use client";

import Image from "next/image";
import { ArrowRight, Check, X } from "lucide-react";
import { getArtistAllowedServices, isArtistCompatible } from "@/lib/booking/artistCompatibility";
import { calculateBookingTotals, formatPriceFrom } from "@/lib/booking/pricing";
import type { ArtistId, ServiceId } from "@/lib/booking/types";
import { artists } from "@/lib/artists/artists";
import { services, webp } from "@/lib/services/services";

export function ServiceSelection({
  selectedServiceIds,
  preselectedArtistId,
  lookPreference,
  intentBanner,
  onToggle,
  onClearLook,
  onDismissBanner,
  onContinue,
  headingRef,
}: {
  selectedServiceIds: ServiceId[];
  preselectedArtistId: ArtistId | null;
  lookPreference: string | null;
  intentBanner: string | null;
  onToggle: (id: ServiceId) => void;
  onClearLook: () => void;
  onDismissBanner: () => void;
  onContinue: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const totals = calculateBookingTotals(selectedServiceIds);
  const preselectedArtist = preselectedArtistId
    ? artists.find(a => a.id === preselectedArtistId)
    : undefined;
  const artistAllowed = preselectedArtistId
    ? getArtistAllowedServices(preselectedArtistId)
    : null;
  const hasIncompatibleSelection = preselectedArtistId
    ? selectedServiceIds.length > 0 && !isArtistCompatible(preselectedArtistId, selectedServiceIds)
    : false;

  return (
    <div className="bk-step-pane" data-step="1">
      <h3 ref={headingRef} tabIndex={-1} className="bk-step-title">
        Choose your <em>ritual.</em>
      </h3>
      <p className="bk-step-sub">Select one or more services for your visit.</p>

      {(lookPreference || intentBanner) && (
        <div className="bk-context-row">
          {lookPreference && (
            <span className="bk-chip">
              <span>Look: <strong>{lookPreference}</strong></span>
              <button type="button" aria-label="Remove selected look" onClick={onClearLook}>
                <X size={14} aria-hidden />
              </button>
            </span>
          )}
          {intentBanner && !lookPreference && (
            <span className="bk-note-inline" role="status">
              <span>{intentBanner}</span>
              <button type="button" aria-label="Dismiss note" onClick={onDismissBanner}>
                <X size={14} aria-hidden />
              </button>
            </span>
          )}
        </div>
      )}

      {preselectedArtist && artistAllowed && !hasIncompatibleSelection && (
        <p className="bk-hint-line">
          With <strong>{preselectedArtist.name}</strong> preselected, compatible rituals are marked below.
        </p>
      )}

      <ul className="bk-service-list" role="group" aria-label="Available rituals">
        {services.map(service => {
          const selected = selectedServiceIds.includes(service.id);
          const artistOffers = artistAllowed ? artistAllowed.includes(service.id) : false;
          return (
            <li key={service.id}>
              <button
                type="button"
                className="bk-service-row"
                data-selected={selected || undefined}
                aria-pressed={selected}
                onClick={() => onToggle(service.id)}
              >
                <span className="bk-service-thumb" aria-hidden="true">
                  <Image
                    src={webp(service.image)}
                    alt=""
                    width={96}
                    height={96}
                    unoptimized
                    onError={e => {
                      const img = e.currentTarget;
                      if (img.getAttribute("src") !== service.image) img.src = service.image;
                    }}
                  />
                </span>
                <span className="bk-service-main">
                  <span className="bk-service-name">
                    <span className="bk-service-num">{service.number}</span>
                    <span>{service.name}</span>
                    {artistOffers && <span className="bk-tag">{preselectedArtist?.name}</span>}
                  </span>
                  <span className="bk-service-meta">{service.duration}</span>
                </span>
                <span className="bk-service-price">{formatPriceFrom(service.price)}</span>
                <span className="bk-service-check" aria-hidden="true">
                  {selected ? <Check size={16} strokeWidth={2.6} /> : <span className="bk-star-outline" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="bk-actions">
        <span className="bk-inline-total" aria-live="polite">
          {selectedServiceIds.length > 0
            ? `${selectedServiceIds.length} selected · ${totals.formattedDuration} · Est. ${totals.formattedPrice}`
            : "Select at least one ritual to continue."}
        </span>
        <button
          type="button"
          className="bk-primary"
          disabled={selectedServiceIds.length === 0}
          onClick={onContinue}
        >
          <span>Continue to artist</span>
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
