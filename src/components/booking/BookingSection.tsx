"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAvailability } from "@/hooks/useAvailability";
import { useBooking } from "@/hooks/useBooking";
import { getCompatibleArtists } from "@/lib/booking/artistCompatibility";
import type { BookingStep, BookingSubmissionPayload } from "@/lib/booking/types";
import { gsap } from "@/lib/gsap";
import { ArtistSelection } from "./ArtistSelection";
import { BookingHeading } from "./BookingHeading";
import { BookingReview } from "./BookingReview";
import { BookingStepper } from "./BookingStepper";
import { BookingSummary } from "./BookingSummary";
import { CustomerDetails } from "./CustomerDetails";
import { MobileBookingBar } from "./MobileBookingBar";
import { ServiceSelection } from "./ServiceSelection";
import { TimeSlotPicker } from "./TimeSlotPicker";

export interface BookingSectionProps {
  onSubmitBooking?: (payload: BookingSubmissionPayload) => Promise<void> | void;
}

export function BookingSection({ onSubmitBooking }: BookingSectionProps = {}) {
  const {
    state,
    toggleService,
    setArtist,
    clearLook,
    clearBanner,
    setDate,
    setSlot,
    updateCustomer,
    goToStep,
    openReview,
    closeReview,
    resetBooking,
  } = useBooking();

  const paneRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prevStepRef = useRef<string>("1");

  const availability = useAvailability({
    serviceIds: state.selectedServiceIds,
    artistId: state.selectedArtistId,
    artistPreference: state.artistPreference,
    date: state.currentStep === 3 ? state.selectedDate : null,
  });

  const compatibleArtists = getCompatibleArtists(state.selectedServiceIds);
  const canReach = useCallback((step: BookingStep) => {
    if (step === 1) return true;
    if (state.selectedServiceIds.length === 0) return false;
    if (step === 2) return true;
    if (compatibleArtists.length === 0) return false;
    if (state.artistPreference === "specific" && !state.selectedArtistId) return false;
    if (step === 3) return true;
    return Boolean(state.selectedDate && state.selectedSlot);
  }, [
    state.selectedServiceIds.length,
    compatibleArtists.length,
    state.artistPreference,
    state.selectedArtistId,
    state.selectedDate,
    state.selectedSlot,
  ]);

  const stepKey = state.reviewMode ? "review" : String(state.currentStep);

  // Subtle directional transition + focus handoff when moving between steps.
  useEffect(() => {
    const prevKey = prevStepRef.current;
    if (prevKey === stepKey) return;
    prevStepRef.current = stepKey;

    const prevNum = prevKey === "review" ? 5 : Number(prevKey);
    const nextNum = stepKey === "review" ? 5 : Number(stepKey);
    const dir = nextNum >= prevNum ? 1 : -1;

    const node = paneRef.current?.querySelector<HTMLElement>(".bk-step-pane");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (node && !reduced) {
      gsap.fromTo(
        node,
        { opacity: 0, x: dir * 24 },
        { opacity: 1, x: 0, duration: 0.36, ease: "power2.out", clearProps: "transform,opacity" },
      );
    }

    window.requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
  }, [stepKey]);

  const mobileBarConfig = (() => {
    if (state.currentStep === 1) {
      return {
        canContinue: state.selectedServiceIds.length > 0,
        label: "Continue",
        action: () => goToStep(2),
      };
    }
    if (state.currentStep === 2) {
      return {
        canContinue: compatibleArtists.length > 0 && (state.artistPreference === "any" || Boolean(state.selectedArtistId)),
        label: "Date & time",
        action: () => goToStep(3),
      };
    }
    if (state.currentStep === 3) {
      return {
        canContinue: Boolean(state.selectedDate && state.selectedSlot),
        label: "Details",
        action: () => goToStep(4),
      };
    }
    return {
      canContinue: true,
      label: "Review",
      action: () => {
        const form = paneRef.current?.querySelector<HTMLFormElement>("form");
        form?.requestSubmit();
      },
    };
  })();

  return (
    <section id="booking" className="bk-section" aria-labelledby="booking-heading" tabIndex={-1}>
      <div className="bk-container">
        <BookingHeading />

        <BookingStepper
          currentStep={state.currentStep}
          maxReachedStep={state.maxReachedStep}
          canReach={canReach}
          onSelect={step => goToStep(step)}
        />

        <div className="bk-grid">
          <div className="bk-main" ref={paneRef}>
            {state.currentStep === 1 && (
              <ServiceSelection
                selectedServiceIds={state.selectedServiceIds}
                preselectedArtistId={state.artistPreference === "specific" ? state.selectedArtistId : null}
                lookPreference={state.lookPreference}
                intentBanner={state.intentBanner}
                onToggle={toggleService}
                onClearLook={clearLook}
                onDismissBanner={clearBanner}
                onContinue={() => goToStep(2)}
                headingRef={headingRef}
              />
            )}

            {state.currentStep === 2 && (
              <ArtistSelection
                selectedServiceIds={state.selectedServiceIds}
                selectedArtistId={state.selectedArtistId}
                artistPreference={state.artistPreference}
                onSelect={setArtist}
                onEditServices={() => goToStep(1)}
                onBack={() => goToStep(1)}
                onContinue={() => goToStep(3)}
                headingRef={headingRef}
              />
            )}

            {state.currentStep === 3 && (
              <TimeSlotPicker
                selectedDate={state.selectedDate}
                selectedSlot={state.selectedSlot}
                artistPreference={state.artistPreference}
                slots={availability.slots}
                loading={availability.loading}
                error={availability.error}
                closedReason={availability.closedReason}
                onSelectDate={setDate}
                onSelectSlot={slot => setSlot(slot)}
                onRetry={availability.retry}
                onBack={() => goToStep(2)}
                onContinue={() => goToStep(4)}
                headingRef={headingRef}
              />
            )}

            {state.currentStep === 4 && !state.reviewMode && (
              <CustomerDetails
                customer={state.customer}
                onChange={updateCustomer}
                onBack={() => goToStep(3)}
                onReview={openReview}
                headingRef={headingRef}
              />
            )}

            {state.currentStep === 4 && state.reviewMode && (
              <BookingReview
                state={state}
                onEditStep={step => goToStep(step)}
                onBack={closeReview}
                onReset={resetBooking}
                onSubmitBooking={onSubmitBooking}
                headingRef={headingRef}
              />
            )}
          </div>

          <BookingSummary state={state} onEditStep={step => goToStep(step)} />
        </div>
      </div>

      <MobileBookingBar
        state={state}
        canContinue={mobileBarConfig.canContinue}
        continueLabel={mobileBarConfig.label}
        onContinue={mobileBarConfig.action}
        onEditStep={step => goToStep(step)}
      />
    </section>
  );
}
