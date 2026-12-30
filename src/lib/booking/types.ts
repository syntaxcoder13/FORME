import type { artists } from "@/lib/artists/artists";
import type { services } from "@/lib/services/services";

export type ServiceId = (typeof services)[number]["id"];
export type ArtistId = (typeof artists)[number]["id"];
export type ArtistPreference = "specific" | "any";
export type BookingStep = 1 | 2 | 3 | 4;
export type SlotGroup = "Morning" | "Afternoon" | "Evening";

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  notes: string;
}

export interface CustomerErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  notes?: string;
}

export interface TimeSlot {
  id: string;
  date: string;
  startMinutes: number;
  endMinutes: number;
  startTimeIso: string;
  label: string;
  endLabel: string;
  group: SlotGroup;
  candidateArtistIds: ArtistId[];
  assignedArtistId: ArtistId;
}

export interface BookingState {
  selectedServiceIds: ServiceId[];
  selectedArtistId: ArtistId | null;
  artistPreference: ArtistPreference;
  lookPreference: string | null;
  selectedDate: string | null;
  selectedSlot: TimeSlot | null;
  customer: CustomerDetails;
  currentStep: BookingStep;
  maxReachedStep: BookingStep;
  reviewMode: boolean;
  intentBanner: string | null;
}

export interface BookingIntent {
  serviceIds?: ServiceId[];
  artistId?: ArtistId;
  artistPreference?: ArtistPreference;
  look?: string | null;
  source?: string;
}

export interface AvailabilityRequest {
  serviceIds: ServiceId[];
  artistId: ArtistId | null;
  artistPreference: ArtistPreference;
  date: string;
  timezone: string;
  signal?: AbortSignal;
}

export interface AvailabilityResponse {
  date: string;
  timezone: string;
  slots: TimeSlot[];
  isPreview: true;
  closedReason?: string;
}

export interface AvailabilityProvider {
  getAvailableSlots: (request: AvailabilityRequest) => Promise<AvailabilityResponse>;
}

export interface BookingSubmissionPayload {
  serviceIds: ServiceId[];
  artistId: ArtistId | "";
  artistPreference: ArtistPreference;
  startTime: string;
  timezone: string;
  lookPreference?: string;
  customer: CustomerDetails;
}
