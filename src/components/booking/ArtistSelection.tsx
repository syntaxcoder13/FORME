"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { artists } from "@/lib/artists/artists";
import { getCompatibleArtists } from "@/lib/booking/artistCompatibility";
import type { ArtistId, ArtistPreference, ServiceId } from "@/lib/booking/types";

export function ArtistSelection({
  selectedServiceIds,
  selectedArtistId,
  artistPreference,
  onSelect,
  onEditServices,
  onBack,
  onContinue,
  headingRef,
}: {
  selectedServiceIds: ServiceId[];
  selectedArtistId: ArtistId | null;
  artistPreference: ArtistPreference;
  onSelect: (artistId: ArtistId | null, preference: ArtistPreference) => void;
  onEditServices: () => void;
  onBack: () => void;
  onContinue: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const compatible = getCompatibleArtists(selectedServiceIds);
  const noMatch = compatible.length === 0;
  const canProceed = !noMatch && (artistPreference === "any" || Boolean(selectedArtistId));

  return (
    <div className="bk-step-pane" data-step="2">
      <h3 ref={headingRef} tabIndex={-1} className="bk-step-title">
        In good <em>hands.</em>
      </h3>
      <p className="bk-step-sub">Choose the artist who feels right for you.</p>

      {noMatch ? (
        <div className="bk-empty-box" role="alert">
          <h4>Separate appointments needed</h4>
          <p>
            No single artist offers every ritual currently selected together. Edit your
            services to continue with one artist, or book the remaining ritual as a
            separate appointment.
          </p>
          <button type="button" className="bk-secondary" onClick={onEditServices}>
            <ArrowLeft size={16} aria-hidden />
            <span>Edit services</span>
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="bk-any-artist"
            data-selected={artistPreference === "any" || undefined}
            aria-pressed={artistPreference === "any"}
            onClick={() => onSelect(null, "any")}
          >
            <span className="bk-any-icon" aria-hidden="true">
              <Sparkles size={18} strokeWidth={1.8} />
            </span>
            <span className="bk-any-copy">
              <strong>Any available artist</strong>
              <span>Matches you automatically with a compatible artist free for your entire visit.</span>
            </span>
            <span className="bk-service-check" aria-hidden="true">
              {artistPreference === "any" ? <Check size={16} strokeWidth={2.6} /> : null}
            </span>
          </button>

          <ul className="bk-artist-grid" role="group" aria-label="Compatible artists">
            {compatible.map(artist => {
              const selected = artistPreference === "specific" && selectedArtistId === artist.id;
              return (
                <li key={artist.id}>
                  <button
                    type="button"
                    className="bk-artist-card"
                    data-selected={selected || undefined}
                    aria-pressed={selected}
                    onClick={() => onSelect(artist.id, "specific")}
                    style={{ "--bk-artist-bg": artist.background } as React.CSSProperties}
                  >
                    <span className="bk-artist-portrait">
                      <Image
                        src={artist.image.replace(".png", ".webp")}
                        alt={artist.alt}
                        width={220}
                        height={220}
                        unoptimized
                        onError={e => {
                          const img = e.currentTarget;
                          if (img.getAttribute("src") !== artist.image) img.src = artist.image;
                        }}
                      />
                    </span>
                    <span className="bk-artist-meta">
                      <span className="bk-artist-head">
                        <strong>{artist.name}</strong>
                        <span className="bk-service-check" aria-hidden="true">
                          {selected ? <Check size={14} strokeWidth={2.6} /> : null}
                        </span>
                      </span>
                      <span className="bk-artist-role">{artist.role}</span>
                      <span className="bk-artist-tags">
                        {artist.specialities.slice(0, 2).join(" · ")}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {compatible.length < artists.length && (
            <p className="bk-hint-line">
              Showing {compatible.length} of {artists.length} artists who offer every selected ritual.
            </p>
          )}
        </>
      )}

      <div className="bk-actions">
        <button type="button" className="bk-ghost" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden />
          <span>Back</span>
        </button>
        <button
          type="button"
          className="bk-primary"
          disabled={!canProceed}
          onClick={onContinue}
        >
          <span>Choose date &amp; time</span>
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
