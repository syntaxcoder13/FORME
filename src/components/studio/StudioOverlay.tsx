import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useOptionalBooking } from "@/context/BookingContext";
import type { ArtistId, ServiceId } from "@/lib/booking/types";
import { sceneNumber, scenes, studioCopy } from "@/lib/studio/studioConfig";

export function StudioIntro() {
  return (
    <div className="studio-intro">
      <header><span>{studioCopy.label}</span><span className="wordmark">FORME®</span></header>
      <h2>
        <span className="studio-line"><span>{studioCopy.intro[0]}</span></span>{" "}
        <span className="studio-line"><em>{studioCopy.intro[1]}</em></span>
      </h2>
      <span className="door-cue" aria-hidden="true">{studioCopy.cue} <ArrowDown size={17} strokeWidth={1.6} /></span>
    </div>
  );
}

export type StudioBookingProps = {
  onBook?: (choice: { artistId?: string; selectedServiceId?: string }) => void;
  artistId?: string;
  selectedServiceId?: string;
};

export function StudioBooking({ onBook, artistId, selectedServiceId }: StudioBookingProps) {
  const booking = useOptionalBooking();
  const [pending, setPending] = useState(false);
  const handleBook = onBook ?? (booking
    ? (choice: { artistId?: string; selectedServiceId?: string }) => booking.openBooking({
      artistId: choice.artistId as ArtistId | undefined,
      serviceIds: choice.selectedServiceId ? [choice.selectedServiceId as ServiceId] : undefined,
      source: "studio",
    })
    : undefined);
  return (
    <div className="studio-finale">
      <div className="seat-kicker">
        <span className="studio-line"><span className="studio-number">{sceneNumber(4)}</span></span>
        <i aria-hidden="true" />
      </div>
      <h3>
        <span className="studio-line"><span>Take a</span></span>{" "}
        <span className="studio-line"><em>seat.</em></span>
      </h3>
      <div className="studio-line"><p>{scenes[4].description}</p></div>
      <div className="seat-mask">
        <div className="seat-target">
          <button type="button" className="seat-book" aria-describedby={handleBook ? undefined : "studio-status"}
            onClick={() => handleBook ? handleBook({ artistId, selectedServiceId }) : setPending(true)}
            onBlur={() => setPending(false)} onKeyDown={e => { if (e.key === "Escape") setPending(false); }}>
            {studioCopy.booking} <ArrowUpRight aria-hidden size="1.2em" />
          </button>
        </div>
      </div>
      {!handleBook && <span role="status" id="studio-status">{pending && studioCopy.pending}</span>}
    </div>
  );
}
