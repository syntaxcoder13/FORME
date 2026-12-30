import { expect, test } from "@playwright/test";
import { getCompatibleArtists, isArtistCompatible } from "../src/lib/booking/artistCompatibility";
import {
  addDaysISO,
  BOOKING_HORIZON_DAYS,
  daysInMonth,
  isDateBookable,
  isLeapYear,
  SALON_TIMEZONE,
} from "../src/lib/booking/businessHours";
import { computeAvailableSlotsSync } from "../src/lib/booking/mockAvailability";
import { calculateBookingTotals, formatDuration, formatINR } from "../src/lib/booking/pricing";
import { hasCustomerErrors, MAX_NOTES_LENGTH, validateCustomer } from "../src/lib/booking/validation";

test("pricing and duration derive accurately from services config", () => {
  const single = calculateBookingTotals(["haircut"]);
  expect(single.totalPrice).toBe(799);
  expect(single.totalMinutes).toBe(45);
  expect(single.formattedPrice).toBe(formatINR(799));
  expect(single.formattedDuration).toBe("45 min");

  const combo = calculateBookingTotals(["haircut", "beard-sculpt"]);
  expect(combo.totalPrice).toBe(1298);
  expect(combo.totalMinutes).toBe(75);
  expect(combo.formattedDuration).toBe(formatDuration(75));
  expect(combo.formattedDuration).toBe("1 hr 15 min");
});

test("artist compatibility filters strictly for all selected services", () => {
  expect(getCompatibleArtists(["haircut"]).map(a => a.id)).toEqual(["marco", "leo", "sofia"]);
  expect(getCompatibleArtists(["haircut", "beard-sculpt"]).map(a => a.id)).toEqual(["marco", "leo"]);
  expect(getCompatibleArtists(["hair-colour"]).map(a => a.id)).toEqual(["sofia"]);
  expect(getCompatibleArtists(["facial"]).map(a => a.id)).toEqual(["noah"]);
  expect(isArtistCompatible("marco", ["haircut", "hot-shave"])).toBe(true);
  expect(isArtistCompatible("leo", ["hot-shave"])).toBe(false);
  // Incompatible combination: no single artist offers both Hot Shave and Hair Colour.
  expect(getCompatibleArtists(["hot-shave", "hair-colour"])).toEqual([]);
});

test("calendar handles leap years, month lengths, past dates, and 60-day horizon", () => {
  expect(isLeapYear(2024)).toBe(true);
  expect(isLeapYear(2028)).toBe(true);
  expect(isLeapYear(2026)).toBe(false);
  expect(daysInMonth(2028, 1)).toBe(29);
  expect(daysInMonth(2026, 1)).toBe(28);
  expect(daysInMonth(2026, 3)).toBe(30);

  const today = "2026-12-30";
  expect(isDateBookable(addDaysISO(today, -1), today)).toBe(false);
  expect(isDateBookable(today, today)).toBe(true);
  expect(isDateBookable(addDaysISO(today, BOOKING_HORIZON_DAYS), today)).toBe(true);
  expect(isDateBookable(addDaysISO(today, BOOKING_HORIZON_DAYS + 1), today)).toBe(false);
});

test("deterministic availability respects closing time, past slots, and any-artist matching", () => {
  const fixedNow = new Date("2026-12-30T08:00:00+05:30"); // 08:00 AM IST
  const tomorrow = "2026-12-31";

  // 150-minute visit (Hair Colour 90 + Hair Spa 60) must end by 20:00 (1200 min).
  const req = {
    serviceIds: ["hair-colour", "hair-spa"] as ("hair-colour" | "hair-spa")[],
    artistId: "sofia" as const,
    artistPreference: "specific" as const,
    date: tomorrow,
    timezone: SALON_TIMEZONE,
  };
  const run1 = computeAvailableSlotsSync(req, fixedNow);
  const run2 = computeAvailableSlotsSync(req, fixedNow);
  expect(run1.slots).toEqual(run2.slots);
  expect(run1.slots.length).toBeGreaterThan(0);
  expect(run1.slots.every(slot => slot.endMinutes <= 20 * 60)).toBe(true);
  expect(run1.slots.every(slot => slot.startMinutes <= 17 * 60 + 30)).toBe(true);

  // Today at 18:45 IST should exclude past slots for a 45-min cut.
  const eveningNow = new Date("2026-12-30T18:45:00+05:30");
  const todaySlots = computeAvailableSlotsSync({
    serviceIds: ["haircut"],
    artistId: null,
    artistPreference: "any",
    date: "2026-12-30",
    timezone: SALON_TIMEZONE,
  }, eveningNow);
  expect(todaySlots.slots.every(slot => slot.startMinutes >= 19 * 60)).toBe(true);
  expect(todaySlots.slots.every(slot => slot.candidateArtistIds.length >= 1)).toBe(true);
  expect(todaySlots.slots.every(slot => ["marco", "leo", "sofia"].includes(slot.assignedArtistId))).toBe(true);
});

test("customer validation enforces Indian phone, name, optional email, and notes limit", () => {
  expect(hasCustomerErrors(validateCustomer({
    fullName: "Aarav O'Connor",
    phone: "+91 98765 43210",
    email: "",
    notes: "Low fade on the sides",
  }))).toBe(false);

  expect(validateCustomer({
    fullName: "",
    phone: "12345",
    email: "not-an-email",
    notes: "x".repeat(MAX_NOTES_LENGTH + 1),
  })).toEqual({
    fullName: expect.any(String),
    phone: expect.any(String),
    email: expect.any(String),
    notes: expect.any(String),
  });
});
