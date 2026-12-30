"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CustomerDetails as CustomerData, CustomerErrors } from "@/lib/booking/types";
import { DEFAULT_COUNTRY, hasCustomerErrors, MAX_NOTES_LENGTH, validateCustomer } from "@/lib/booking/validation";

export function CustomerDetails({
  customer,
  onChange,
  onBack,
  onReview,
  headingRef,
}: {
  customer: CustomerData;
  onChange: (patch: Partial<CustomerData>) => void;
  onBack: () => void;
  onReview: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function updateField<K extends keyof CustomerData>(field: K, value: CustomerData[K]) {
    const next = { ...customer, [field]: value };
    onChange({ [field]: value });
    if (submitted) {
      setErrors(validateCustomer(next));
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validateCustomer(customer);
    setErrors(nextErrors);
    if (hasCustomerErrors(nextErrors)) {
      const firstKey = Object.keys(nextErrors)[0];
      document.getElementById(`bk-${firstKey}`)?.focus();
      return;
    }
    onReview();
  }

  return (
    <form className="bk-step-pane" data-step="4" onSubmit={handleSubmit} noValidate>
      <h3 ref={headingRef} tabIndex={-1} className="bk-step-title">
        Almost <em>there.</em>
      </h3>
      <p className="bk-step-sub">
        Share your details to review your appointment request. Nothing is saved or submitted yet.
      </p>

      <div className="bk-form-grid">
        <div className="bk-field">
          <label htmlFor="bk-fullName">
            Full name <span className="bk-req" aria-hidden="true">*</span>
          </label>
          <input
            id="bk-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={customer.fullName}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "bk-fullName-err" : undefined}
            onChange={e => updateField("fullName", e.target.value)}
          />
          {errors.fullName && (
            <span id="bk-fullName-err" className="bk-error" role="alert">{errors.fullName}</span>
          )}
        </div>

        <div className="bk-field">
          <label htmlFor="bk-phone">
            Mobile number <span className="bk-req" aria-hidden="true">*</span>
          </label>
          <input
            id="bk-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="+91 98765 43210"
            value={customer.phone}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "bk-phone-err" : "bk-phone-hint"}
            onChange={e => updateField("phone", e.target.value)}
          />
          {errors.phone ? (
            <span id="bk-phone-err" className="bk-error" role="alert">{errors.phone}</span>
          ) : (
            <span id="bk-phone-hint" className="bk-field-hint">
              Indian mobile number ({DEFAULT_COUNTRY.dialCode} optional)
            </span>
          )}
        </div>

        <div className="bk-field bk-field-wide">
          <label htmlFor="bk-email">
            Email address <span className="bk-opt">(Optional)</span>
          </label>
          <input
            id="bk-email"
            name="email"
            type="email"
            autoComplete="email"
            value={customer.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "bk-email-err" : undefined}
            onChange={e => updateField("email", e.target.value)}
          />
          {errors.email && (
            <span id="bk-email-err" className="bk-error" role="alert">{errors.email}</span>
          )}
        </div>

        <div className="bk-field bk-field-wide">
          <label htmlFor="bk-notes">
            Special requests or preferences <span className="bk-opt">(Optional)</span>
          </label>
          <textarea
            id="bk-notes"
            name="notes"
            rows={3}
            maxLength={MAX_NOTES_LENGTH}
            value={customer.notes}
            aria-invalid={Boolean(errors.notes)}
            aria-describedby="bk-notes-count"
            onChange={e => updateField("notes", e.target.value)}
          />
          <span id="bk-notes-count" className="bk-field-hint">
            {customer.notes.length} / {MAX_NOTES_LENGTH} characters
          </span>
          {errors.notes && (
            <span className="bk-error" role="alert">{errors.notes}</span>
          )}
        </div>
      </div>

      <div className="bk-actions">
        <button type="button" className="bk-ghost" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden />
          <span>Back</span>
        </button>
        <button type="submit" className="bk-primary">
          <span>Review appointment</span>
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </form>
  );
}
