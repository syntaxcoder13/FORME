"use client";

import { ArrowUpRight } from "lucide-react";
import { useOptionalBooking } from "@/context/BookingContext";

export function MagneticButton() {
  const booking = useOptionalBooking();
  return (
    <div className="booking-target">
      <button
        type="button"
        className="booking flex items-center rounded-full"
        onClick={() => booking?.openBooking({ serviceIds: ["haircut"], source: "hero" })}
      >
        Book a cut <ArrowUpRight aria-hidden size="1.1em" strokeWidth={2.2} />
      </button>
    </div>
  );
}
