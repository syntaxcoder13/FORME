import { getCompatibleArtists, isArtistCompatible } from "./artistCompatibility";
import { classifySlotGroup } from "./availability";
import {
  ARTIST_BREAKS,
  BOOKING_HORIZON_DAYS,
  formatMinutes12h,
  getSalonNow,
  isDateBookable,
  SALON_TIMEZONE,
  SLOT_INTERVAL_MINUTES,
  toStartTimeISO,
  WEEKLY_HOURS,
  weekdayOfISO,
  type TimeWindow,
} from "./businessHours";
import { calculateBookingTotals } from "./pricing";
import type { ArtistId, AvailabilityProvider, AvailabilityRequest, AvailabilityResponse, TimeSlot } from "./types";

// Deterministic string hash so preview availability stays identical across renders.
function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && aEnd > bStart;
}

// Predictable sample busy intervals representing existing demonstration bookings.
function getSampleBlockedWindows(artistId: ArtistId, date: string, open: number, close: number): TimeWindow[] {
  const blocks: TimeWindow[] = [...(ARTIST_BREAKS[artistId] ?? [])];
  const seed = hashSeed(`${artistId}:${date}`);

  // Two short deterministic sample bookings leaving generous room for longer
  // multi-service rituals (e.g. 90–150 min colour + spa appointments).
  const morningOffset = (seed % 2) * 30;
  blocks.push({ startMinutes: open + morningOffset, endMinutes: open + 30 + morningOffset });

  const eveningStart = close - 90 - ((seed >> 4) % 2) * 30;
  blocks.push({ startMinutes: eveningStart, endMinutes: eveningStart + 30 });

  return blocks;
}

export function computeAvailableSlotsSync(
  request: AvailabilityRequest,
  now = new Date(),
): AvailabilityResponse {
  const timezone = request.timezone || SALON_TIMEZONE;
  const { today, minutesNow } = getSalonNow(timezone, now);
  const { totalMinutes } = calculateBookingTotals(request.serviceIds);

  if (totalMinutes <= 0) {
    return { date: request.date, timezone, slots: [], isPreview: true };
  }

  if (!isDateBookable(request.date, today, BOOKING_HORIZON_DAYS)) {
    return {
      date: request.date,
      timezone,
      slots: [],
      isPreview: true,
      closedReason: "Please pick a date within the next 60 days when the studio is open.",
    };
  }

  const hours = WEEKLY_HOURS[weekdayOfISO(request.date)];
  if (!hours || hours.closed) {
    return {
      date: request.date,
      timezone,
      slots: [],
      isPreview: true,
      closedReason: "The studio is closed on the selected date.",
    };
  }

  const compatibleArtists = getCompatibleArtists(request.serviceIds);
  const candidatePool: ArtistId[] = request.artistPreference === "specific" && request.artistId
    ? (isArtistCompatible(request.artistId, request.serviceIds) ? [request.artistId] : [])
    : compatibleArtists.map(a => a.id);

  if (candidatePool.length === 0) {
    return { date: request.date, timezone, slots: [], isPreview: true };
  }

  const blockedByArtist = new Map<ArtistId, TimeWindow[]>();
  for (const id of candidatePool) {
    blockedByArtist.set(id, getSampleBlockedWindows(id, request.date, hours.openMinutes, hours.closeMinutes));
  }

  const isToday = request.date === today;
  const slots: TimeSlot[] = [];

  for (
    let start = hours.openMinutes;
    start + totalMinutes <= hours.closeMinutes;
    start += SLOT_INTERVAL_MINUTES
  ) {
    // Exclude slots already in the past (with a small 15-minute booking lead time) for today.
    if (isToday && start < minutesNow + 15) continue;

    const end = start + totalMinutes;
    const freeArtists = candidatePool.filter(artistId => {
      const blocks = blockedByArtist.get(artistId) ?? [];
      return blocks.every(block => !overlaps(start, end, block.startMinutes, block.endMinutes));
    });

    if (freeArtists.length === 0) continue;

    const assignedArtistId = freeArtists[0];
    slots.push({
      id: `${request.date}:${start}:${end}:${assignedArtistId}`,
      date: request.date,
      startMinutes: start,
      endMinutes: end,
      startTimeIso: toStartTimeISO(request.date, start, timezone),
      label: formatMinutes12h(start),
      endLabel: formatMinutes12h(end),
      group: classifySlotGroup(start),
      candidateArtistIds: freeArtists,
      assignedArtistId,
    });
  }

  return { date: request.date, timezone, slots, isPreview: true };
}

// Development adapter implementing the AvailabilityProvider interface.
export const mockAvailabilityProvider: AvailabilityProvider = {
  getAvailableSlots(request) {
    return new Promise((resolve, reject) => {
      if (request.signal?.aborted) {
        reject(new DOMException("Availability request aborted", "AbortError"));
        return;
      }
      const timer = window.setTimeout(() => {
        try {
          resolve(computeAvailableSlotsSync(request));
        } catch (error) {
          reject(error);
        }
      }, 140);

      request.signal?.addEventListener("abort", () => {
        window.clearTimeout(timer);
        reject(new DOMException("Availability request aborted", "AbortError"));
      }, { once: true });
    });
  },
};
