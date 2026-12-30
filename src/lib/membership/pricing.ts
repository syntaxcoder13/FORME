import { plans, type Selection } from "./plans";

const format = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
});
export const inr = (value: number) => format.format(value);

// Display estimates only. Checkout must look up the current plan and
// validate the charge on the server using the two identifiers.
export function quote({planId, billingInterval}: Selection) {
  const monthly = plans[planId].monthly;
  const annual = billingInterval === "annually";
  const months = 12;
  const paidMonths = 10;
  const amount = annual ? monthly * paidMonths : monthly;
  return {
    amount: inr(amount), period: annual ? "per year" : "per month",
    annual: annual ? {
      savings: inr(monthly * months - amount),
      equivalent: inr(amount / months),
      included: (months - paidMonths) + " months included",
    } : null,
  };
}
