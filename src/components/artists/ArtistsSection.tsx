"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { artists, displayMetrics, frames, type ArtistChoice } from "@/lib/artists/artists";
import { useOptionalBooking } from "@/context/BookingContext";
import type { ArtistId, ServiceId } from "@/lib/booking/types";
import { useArtistsTimeline } from "@/hooks/useArtistsTimeline";
import { useArtistParallax } from "@/hooks/useArtistParallax";

export interface ArtistsSectionProps {
  onBook?: (choice: ArtistChoice) => void;
  selectedServiceId?: string;
}

function Profile({ artist }: { artist: typeof artists[number] }) {
  const pose = frames[artist.id];
  const metrics = displayMetrics[artist.id];
  const totalWidth = metrics.viewBoxWidth + metrics.tracking * Math.max(0, artist.displayName.length - 1);
  return (
    <article className="artist-panel" data-artist={artist.id} aria-label={artist.name}
      style={{ "--size": pose.size, "--shift": pose.shift, "--name-width": pose.width } as CSSProperties}>
      <div className="artist-visual">
        <div className="artist-type" aria-hidden="true">
          <svg viewBox={`0 0 ${totalWidth} 1792`} preserveAspectRatio="xMidYMax meet"
            fill={artist.display} fontSize="2048">
            <text x={totalWidth / 2} y="1776" textAnchor="middle"
              letterSpacing={metrics.tracking}>{artist.displayName}</text>
          </svg>
        </div>
        <div className="artist-slide">
          <div className="artist-depth">
            <Image className="artist-image" src={artist.image.replace(".png", ".webp")}
              data-original={artist.image} width={1254} height={1254} unoptimized
              fetchPriority="low" draggable={false} alt={artist.alt}
              onError={event => {
                const image = event.currentTarget;
                if (image.getAttribute("src") !== artist.image) image.src = artist.image;
                else image.hidden = true;
              }} />
            <span className="portrait-error" role="status">Portrait unavailable</span>
          </div>
        </div>
      </div>
      <div className="artist-info">
        <div className="artist-mask"><span className="artist-count">{artist.number} / 04</span></div>
        <div className="artist-mask"><h3>{artist.name}</h3></div>
        <div className="artist-mask"><p className="artist-role">{artist.role}</p></div>
        <div className="artist-mask bio"><p>{artist.biography}</p></div>
      </div>
      <div className="artist-skills">
        <div className="artist-mask"><h4>Specialities</h4></div>
        <ul>{artist.specialities.map(item => <li className="artist-mask" key={item}><span>{item}</span></li>)}</ul>
        <div className="artist-mask signature"><blockquote>“{artist.quote}”</blockquote></div>
      </div>
    </article>
  );
}

function BookingButton({
  index,
  onBook,
  selectedServiceId,
}: {
  index: number;
  onBook?: (choice: ArtistChoice) => void;
  selectedServiceId?: string;
}) {
  const artist = artists[index];
  const [pending, setPending] = useState("");
  return (
    <div className="artist-booking">
      <button type="button" className="artist-button" data-artist-id={artist.id}
        aria-describedby={!onBook ? "artist-booking-state" : undefined}
        onClick={() => {
          if (onBook) onBook({ artistId: artist.id, artistName: artist.name, selectedServiceId });
          else setPending(artist.id);
        }}
        onKeyDown={event => { if (event.key === "Escape") setPending(""); }}
        onBlur={() => setPending("")}>
        <span className="book-window"><span key={artist.id}>Book {artist.name}</span></span>
        <ArrowUpRight size="1.22em" aria-hidden />
      </button>
      {!onBook && <span id="artist-booking-state" role="status" data-open={pending === artist.id}>
        {pending === artist.id ? "Online booking coming soon" : ""}
      </span>}
    </div>
  );
}

export function ArtistsSection({ onBook, selectedServiceId }: ArtistsSectionProps = {}) {
  const booking = useOptionalBooking();
  const resolvedOnBook = onBook ?? (booking
    ? (choice: ArtistChoice) => booking.openBooking({
      artistId: choice.artistId as ArtistId,
      serviceIds: choice.selectedServiceId ? [choice.selectedServiceId as ServiceId] : undefined,
      source: "artists",
    })
    : undefined);
  const chapter = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const move = useArtistsTimeline(chapter, setActive);
  useArtistParallax(chapter);
  const touch = useRef<{ x: number; y: number } | null>(null);
  function keys(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const index = { ArrowRight: "next", ArrowLeft: "prev", Home: 0, End: artists.length - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    move(index === "next" || index === "prev" ? index : Number(index));
  }
  return (
    <div className="artist-chapter" ref={chapter}>
      <section id="artists" aria-labelledby="artist-heading" tabIndex={-1} onKeyDown={keys}
        onTouchStart={event => {
          const p = event.touches[0];
          touch.current = event.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          if (!touch.current) return;
          const dx = event.changedTouches[0].clientX - touch.current.x;
          const dy = event.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.45)) move(dx < 0 ? "next" : "prev");
        }}>
        <div className="artists-intro" aria-hidden="true">
          <span><span>Meet the</span></span>
          <span><em>Artists.</em></span>
          <i />
        </div>
        <div className="artist-campaign">
          <header className="artist-bar">
            <span>05 / THE ARTISTS</span>
            <h2 id="artist-heading">Meet the <em>Artists.</em></h2>
            <span className="wordmark">FORME®</span>
          </header>
          {artists.map(artist => <Profile key={artist.id} artist={artist} />)}
          <div className="artist-actions">
            <BookingButton index={active} onBook={resolvedOnBook} selectedServiceId={selectedServiceId} />
            <div className="artist-arrows">
              <button type="button" aria-label="Previous artist" onClick={() => move("prev")}><ArrowLeft /></button>
              <button type="button" aria-label="Next artist" onClick={() => move("next")}><ArrowRight /></button>
            </div>
          </div>
          <div className="artist-foot">
            <div className="artist-track" aria-hidden="true">
              {artists.map(({ id }, i) => <i key={id} data-past={i <= active} />)}
            </div>
            <nav aria-label="Choose an artist" className="artist-selector">
              <i aria-hidden="true" />
              {artists.map(({ id, name }, i) => (
                <button key={id} type="button" aria-current={active === i ? "true" : undefined}
                  onClick={() => move(i)}>{name}</button>
              ))}
            </nav>
            <button type="button" className="skip-artists" onClick={() => move("skip")}>
              Skip artists <ArrowDown aria-hidden size="1.1em" />
            </button>
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {artists[active].name}, {artists[active].role}
          </span>
        </div>
      </section>
    </div>
  );
}
