import type { CustomerDetails, CustomerErrors } from "./types";

export const MAX_NOTES_LENGTH = 400;

export interface PhoneCountryConfig {
  code: string;
  dialCode: string;
  label: string;
  pattern: RegExp;
  hint: string;
}

export const DEFAULT_COUNTRY: PhoneCountryConfig = {
  code: "IN",
  dialCode: "+91",
  label: "India (+91)",
  pattern: /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/,
  hint: "Enter a valid 10-digit Indian mobile number (optional +91).",
};

const NAME_PATTERN = /^[\p{L}\p{M}\s.'-]+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s()-]/g, "");
}

export function validateCustomer(
  customer: CustomerDetails,
  country: PhoneCountryConfig = DEFAULT_COUNTRY,
): CustomerErrors {
  const errors: CustomerErrors = {};
  const name = customer.fullName.trim();
  const phone = customer.phone.trim();
  const email = customer.email.trim();

  if (!name) {
    errors.fullName = "Please enter your full name.";
  } else if (name.length < 2) {
    errors.fullName = "Name should be at least 2 characters.";
  } else if (!NAME_PATTERN.test(name)) {
    errors.fullName = "Please use letters, spaces, apostrophes, periods, or hyphens.";
  }

  if (!phone) {
    errors.phone = "Please enter your mobile number.";
  } else {
    const cleaned = normalizePhone(phone);
    if (!country.pattern.test(cleaned)) {
      errors.phone = country.hint;
    }
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address or leave it blank.";
  }

  if (customer.notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Please keep notes under ${MAX_NOTES_LENGTH} characters.`;
  }

  return errors;
}

export function hasCustomerErrors(errors: CustomerErrors): boolean {
  return Object.keys(errors).length > 0;
}
