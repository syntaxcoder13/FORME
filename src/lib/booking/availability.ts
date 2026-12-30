import type { SlotGroup, TimeSlot } from "./types";

export type { AvailabilityProvider, AvailabilityRequest, AvailabilityResponse } from "./types";

export const SLOT_GROUPS: readonly SlotGroup[] = ["Morning", "Afternoon", "Evening"] as const;

export function classifySlotGroup(startMinutes: number): SlotGroup {
  if (startMinutes < 12 * 60) return "Morning";
  if (startMinutes < 17 * 60) return "Afternoon";
  return "Evening";
}

export function groupSlotsByPeriod(slots: readonly TimeSlot[]): Record<SlotGroup, TimeSlot[]> {
  return {
    Morning: slots.filter(slot => slot.group === "Morning"),
    Afternoon: slots.filter(slot => slot.group === "Afternoon"),
    Evening: slots.filter(slot => slot.group === "Evening"),
  };
}
