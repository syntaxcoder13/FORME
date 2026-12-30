import { services } from "@/lib/services/services";
import type { ServiceId } from "./types";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inr.format(amount);
}

export function formatPriceFrom(amount: number): string {
  return `From ${formatINR(amount)}`;
}

// Reads duration directly from trusted service records (e.g. "45 min" -> 45).
export function parseDurationMinutes(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

export function formatDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return "0 min";
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}

export function getServiceById(id: ServiceId) {
  return services.find(service => service.id === id);
}

// Always derive totals dynamically from trusted service configuration — never
// store calculated totals as authoritative client state.
export function calculateBookingTotals(serviceIds: readonly ServiceId[]) {
  const selected = serviceIds
    .map(id => getServiceById(id))
    .filter((item): item is (typeof services)[number] => Boolean(item));

  const totalPrice = selected.reduce((sum, item) => sum + item.price, 0);
  const totalMinutes = selected.reduce((sum, item) => sum + parseDurationMinutes(item.duration), 0);

  return {
    selected,
    totalPrice,
    totalMinutes,
    formattedPrice: formatINR(totalPrice),
    formattedDuration: formatDuration(totalMinutes),
    isEstimate: selected.length > 0,
  };
}
