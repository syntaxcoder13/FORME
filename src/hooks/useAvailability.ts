"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SALON_TIMEZONE } from "@/lib/booking/businessHours";
import { mockAvailabilityProvider } from "@/lib/booking/mockAvailability";
import type { ArtistId, ArtistPreference, AvailabilityProvider, ServiceId, TimeSlot } from "@/lib/booking/types";

export interface UseAvailabilityParams {
  serviceIds: ServiceId[];
  artistId: ArtistId | null;
  artistPreference: ArtistPreference;
  date: string | null;
  provider?: AvailabilityProvider;
}

export interface UseAvailabilityResult {
  slots: TimeSlot[];
  loading: boolean;
  error: string | null;
  closedReason?: string;
  isPreview: boolean;
  retry: () => void;
}

interface AvailabilitySnapshot {
  key: string;
  slots: TimeSlot[];
  error: string | null;
  closedReason?: string;
}

export function useAvailability({
  serviceIds,
  artistId,
  artistPreference,
  date,
  provider = mockAvailabilityProvider,
}: UseAvailabilityParams): UseAvailabilityResult {
  const [reloadKey, setReloadKey] = useState(0);
  const [snapshot, setSnapshot] = useState<AvailabilitySnapshot>({
    key: "",
    slots: [],
    error: null,
  });
  const requestSeq = useRef(0);
  const serviceKey = serviceIds.join(",");
  const hasQuery = Boolean(date) && serviceIds.length > 0;
  const queryKey = hasQuery
    ? `${serviceKey}|${artistPreference}|${artistId ?? ""}|${date}|${reloadKey}`
    : "";

  const retry = useCallback(() => setReloadKey(k => k + 1), []);

  useEffect(() => {
    if (!hasQuery || !date) return;

    const controller = new AbortController();
    const currentSeq = ++requestSeq.current;
    const key = queryKey;

    provider
      .getAvailableSlots({
        serviceIds,
        artistId,
        artistPreference,
        date,
        timezone: SALON_TIMEZONE,
        signal: controller.signal,
      })
      .then(response => {
        if (controller.signal.aborted || currentSeq !== requestSeq.current) return;
        setSnapshot({
          key,
          slots: response.slots,
          error: null,
          closedReason: response.closedReason,
        });
      })
      .catch(err => {
        if (controller.signal.aborted || err?.name === "AbortError" || currentSeq !== requestSeq.current) return;
        setSnapshot({
          key,
          slots: [],
          error: "We couldn't load available times right now. Please try again.",
        });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, provider]);

  if (!hasQuery) {
    return { slots: [], loading: false, error: null, isPreview: true, retry };
  }

  const matched = snapshot.key === queryKey;
  return {
    slots: matched ? snapshot.slots : [],
    loading: !matched,
    error: matched ? snapshot.error : null,
    closedReason: matched ? snapshot.closedReason : undefined,
    isPreview: true,
    retry,
  };
}
