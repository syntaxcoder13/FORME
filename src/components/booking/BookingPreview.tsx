"use client";

import { Info } from "lucide-react";

export function BookingPreview({ message }: { message?: string }) {
  return (
    <div className="bk-preview-banner" role="note">
      <Info size={18} strokeWidth={2} aria-hidden />
      <div>
        <strong>Booking preview — reservations are not live yet.</strong>
        <p>
          {message ?? "No appointment has been reserved, charged, or sent via SMS, email, or WhatsApp. Pricing and availability shown are demonstration data."}
        </p>
      </div>
    </div>
  );
}
