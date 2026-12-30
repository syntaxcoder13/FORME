"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { scrollToSection, useScroller } from "@/components/providers/SmoothScrollProvider";
import { isArtistCompatible } from "@/lib/booking/artistCompatibility";
import { getSalonNow, SALON_TIMEZONE } from "@/lib/booking/businessHours";
import type {
  ArtistId,
  ArtistPreference,
  BookingIntent,
  BookingState,
  BookingStep,
  CustomerDetails,
  ServiceId,
  TimeSlot,
} from "@/lib/booking/types";
import { hasCustomerErrors, validateCustomer } from "@/lib/booking/validation";

type BookingAction =
  | { type: "TOGGLE_SERVICE"; serviceId: ServiceId }
  | { type: "SET_SERVICES"; serviceIds: ServiceId[] }
  | { type: "SET_ARTIST"; artistId: ArtistId | null; preference: ArtistPreference }
  | { type: "CLEAR_LOOK" }
  | { type: "CLEAR_BANNER" }
  | { type: "SET_DATE"; date: string }
  | { type: "SET_SLOT"; slot: TimeSlot | null }
  | { type: "UPDATE_CUSTOMER"; patch: Partial<CustomerDetails> }
  | { type: "GO_TO_STEP"; step: BookingStep }
  | { type: "OPEN_REVIEW" }
  | { type: "CLOSE_REVIEW" }
  | { type: "APPLY_INTENT"; intent: BookingIntent }
  | { type: "RESET" };

function createInitialState(): BookingState {
  return {
    selectedServiceIds: [],
    selectedArtistId: null,
    artistPreference: "any",
    lookPreference: null,
    selectedDate: null,
    selectedSlot: null,
    customer: {
      fullName: "",
      email: "",
      phone: "",
      notes: "",
    },
    currentStep: 1,
    maxReachedStep: 1,
    reviewMode: false,
    intentBanner: null,
  };
}

function reconcileAfterServices(state: BookingState, nextServices: ServiceId[]): BookingState {
  const compatible = state.artistPreference !== "specific"
    || !state.selectedArtistId
    || isArtistCompatible(state.selectedArtistId, nextServices);

  // If a previously chosen artist becomes incompatible, clear both artist and slot.
  const nextArtistId = compatible ? state.selectedArtistId : null;
  const nextPreference: ArtistPreference = compatible ? state.artistPreference : "any";
  const maxStep: BookingStep = nextServices.length === 0 ? 1 : state.maxReachedStep;

  return {
    ...state,
    selectedServiceIds: nextServices,
    selectedArtistId: nextArtistId,
    artistPreference: nextPreference,
    selectedSlot: null,
    reviewMode: false,
    maxReachedStep: compatible ? maxStep : (Math.min(maxStep, 2) as BookingStep),
    intentBanner: !compatible
      ? "Your previous artist does not offer every selected ritual, so artist and time were reset."
      : null,
  };
}

function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case "TOGGLE_SERVICE": {
      const exists = state.selectedServiceIds.includes(action.serviceId);
      const next = exists
        ? state.selectedServiceIds.filter(id => id !== action.serviceId)
        : [...state.selectedServiceIds, action.serviceId];
      return reconcileAfterServices(state, next);
    }
    case "SET_SERVICES":
      return reconcileAfterServices(state, Array.from(new Set(action.serviceIds)));
    case "SET_ARTIST": {
      const changed = action.artistId !== state.selectedArtistId || action.preference !== state.artistPreference;
      return {
        ...state,
        selectedArtistId: action.preference === "specific" ? action.artistId : null,
        artistPreference: action.preference,
        selectedSlot: changed ? null : state.selectedSlot,
        reviewMode: false,
        intentBanner: null,
      };
    }
    case "CLEAR_LOOK":
      return { ...state, lookPreference: null };
    case "CLEAR_BANNER":
      return { ...state, intentBanner: null };
    case "SET_DATE":
      return {
        ...state,
        selectedDate: action.date,
        selectedSlot: action.date === state.selectedDate ? state.selectedSlot : null,
        reviewMode: false,
      };
    case "SET_SLOT":
      return { ...state, selectedSlot: action.slot, reviewMode: false };
    case "UPDATE_CUSTOMER":
      return {
        ...state,
        customer: { ...state.customer, ...action.patch },
        reviewMode: false,
      };
    case "GO_TO_STEP": {
      const target = action.step;
      if (target > 1 && state.selectedServiceIds.length === 0) return state;
      if (target > 2 && state.artistPreference === "specific" && !state.selectedArtistId) return state;
      if (target > 3 && (!state.selectedDate || !state.selectedSlot)) return state;
      return {
        ...state,
        currentStep: target,
        maxReachedStep: Math.max(state.maxReachedStep, target) as BookingStep,
        reviewMode: false,
      };
    }
    case "OPEN_REVIEW": {
      const errors = validateCustomer(state.customer);
      if (hasCustomerErrors(errors) || !state.selectedSlot || state.selectedServiceIds.length === 0) {
        return state;
      }
      return { ...state, currentStep: 4, maxReachedStep: 4, reviewMode: true };
    }
    case "CLOSE_REVIEW":
      return { ...state, reviewMode: false };
    case "APPLY_INTENT": {
      const { intent } = action;
      const nextServices = intent.serviceIds !== undefined
        ? Array.from(new Set(intent.serviceIds))
        : [];
      const wantsSpecific = Boolean(intent.artistId);
      const artistId = wantsSpecific ? intent.artistId! : null;
      const compatible = !artistId || isArtistCompatible(artistId, nextServices);
      const nextDate = state.selectedDate ?? getSalonNow(SALON_TIMEZONE).today;

      let banner: string | null = null;
      if (intent.look) banner = `Selected look: ${intent.look}`;
      else if (artistId && compatible && nextServices.length === 0) {
        banner = "Artist preselected — choose a compatible ritual to continue.";
      }

      return {
        ...state,
        selectedServiceIds: nextServices,
        selectedArtistId: compatible ? artistId : null,
        artistPreference: compatible && artistId ? "specific" : (intent.artistPreference ?? "any"),
        lookPreference: intent.look !== undefined ? intent.look : null,
        selectedDate: nextDate,
        selectedSlot: null,
        currentStep: 1,
        maxReachedStep: nextServices.length > 0 ? 2 : 1,
        reviewMode: false,
        intentBanner: banner,
      };
    }
    case "RESET":
      return createInitialState();
    default:
      return state;
  }
}

export interface BookingContextValue {
  state: BookingState;
  toggleService: (id: ServiceId) => void;
  setServices: (ids: ServiceId[]) => void;
  setArtist: (artistId: ArtistId | null, preference: ArtistPreference) => void;
  clearLook: () => void;
  clearBanner: () => void;
  setDate: (date: string) => void;
  setSlot: (slot: TimeSlot | null) => void;
  updateCustomer: (patch: Partial<CustomerDetails>) => void;
  goToStep: (step: BookingStep) => void;
  openReview: () => void;
  closeReview: () => void;
  openBooking: (intent?: BookingIntent) => void;
  resetBooking: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const scroller = useScroller();
  const [state, dispatch] = useReducer(bookingReducer, undefined, createInitialState);

  const toggleService = useCallback((serviceId: ServiceId) => dispatch({ type: "TOGGLE_SERVICE", serviceId }), []);
  const setServices = useCallback((serviceIds: ServiceId[]) => dispatch({ type: "SET_SERVICES", serviceIds }), []);
  const setArtist = useCallback(
    (artistId: ArtistId | null, preference: ArtistPreference) => dispatch({ type: "SET_ARTIST", artistId, preference }),
    [],
  );
  const clearLook = useCallback(() => dispatch({ type: "CLEAR_LOOK" }), []);
  const clearBanner = useCallback(() => dispatch({ type: "CLEAR_BANNER" }), []);
  const setDate = useCallback((date: string) => dispatch({ type: "SET_DATE", date }), []);
  const setSlot = useCallback((slot: TimeSlot | null) => dispatch({ type: "SET_SLOT", slot }), []);
  const updateCustomer = useCallback((patch: Partial<CustomerDetails>) => dispatch({ type: "UPDATE_CUSTOMER", patch }), []);
  const goToStep = useCallback((step: BookingStep) => dispatch({ type: "GO_TO_STEP", step }), []);
  const openReview = useCallback(() => dispatch({ type: "OPEN_REVIEW" }), []);
  const closeReview = useCallback(() => dispatch({ type: "CLOSE_REVIEW" }), []);
  const resetBooking = useCallback(() => dispatch({ type: "RESET" }), []);

  const openBooking = useCallback((intent: BookingIntent = {}) => {
    dispatch({ type: "APPLY_INTENT", intent });
    if (typeof window !== "undefined" && window.location.hash !== "#booking") {
      window.history.pushState(null, "", "#booking");
    }
    window.requestAnimationFrame(() => {
      scrollToSection(scroller.current, "booking");
    });
  }, [scroller]);

  const value = useMemo<BookingContextValue>(() => ({
    state,
    toggleService,
    setServices,
    setArtist,
    clearLook,
    clearBanner,
    setDate,
    setSlot,
    updateCustomer,
    goToStep,
    openReview,
    closeReview,
    openBooking,
    resetBooking,
  }), [
    state,
    toggleService,
    setServices,
    setArtist,
    clearLook,
    clearBanner,
    setDate,
    setSlot,
    updateCustomer,
    goToStep,
    openReview,
    closeReview,
    openBooking,
    resetBooking,
  ]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within a BookingProvider");
  return ctx;
}

export function useOptionalBooking(): BookingContextValue | null {
  return useContext(BookingContext);
}
