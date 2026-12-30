import { ArrowUpRight, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { useScroller } from "@/components/providers/SmoothScrollProvider";
import { clubCopy as copy, billing, plans, type Checkout, type Plan, type Selection } from "@/lib/membership/plans";
import { quote } from "@/lib/membership/pricing";
import { Art } from "./MembershipDeck";

export function Benefits({plan}: {plan:Plan}) {
  return <div className="club-benefits">
    <h3>{copy.benefits}</h3>
    <ul>{plan.benefits.map((benefit,i) => <li key={benefit} style={{animationDelay:i * 33 + "ms"}}>{benefit}</li>)}</ul>
  </div>;
}

export function MembershipDrawer({selection, close, onCheckout}: {
  selection:Selection; close:()=>void; onCheckout?:Checkout;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useScroller();
  const plan = plans[selection.planId];
  const price = quote(selection);
  const change = useRef(false);
  useLayoutEffect(() => {
    const node = dialog.current!;
    const html = document.documentElement;
    const {overflow,scrollbarGutter} = html.style;
    const opener = document.activeElement;
    const lenis = scroller.current;
    const resume = lenis && !lenis.isStopped;
    const gutter = innerWidth > html.clientWidth;
    if (resume) lenis.stop();
    if (gutter) html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
    node.showModal();
    node.querySelector("button")?.focus({preventScroll:true});
    return () => {
      node.close();
      html.style.overflow = overflow;
      html.style.scrollbarGutter = scrollbarGutter;
      if (resume) lenis.start();
      if (change.current) {
        const option = document.querySelector<HTMLElement>('.club-selector [aria-checked="true"]');
        option?.focus({preventScroll:true});
        option?.scrollIntoView({block:"nearest"});
      } else if (opener instanceof HTMLElement) opener.focus({preventScroll:true});
    };
  },[scroller]);

  return (
    <dialog ref={dialog} className="club-drawer" data-lenis-prevent="" aria-labelledby="club-summary"
      onCancel={e => {e.preventDefault(); close();}}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => {
        if (e.key !== "Tab") return;
        const choices = e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled");
        const first = choices[0], last = choices[choices.length-1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }}>
      <div className="club-sheet">
        <header><h2 id="club-summary">{copy.summary}</h2>
          <button type="button" aria-label="Close membership summary" onClick={close}><X strokeWidth={1.6}/></button>
        </header>
        <Art plan={plan} />
        <div className="club-total">
          <div><strong>{plan.name}</strong><span>{billing[selection.billingInterval]}</span></div>
          <div><strong>{price.amount}</strong><span>{price.period}</span></div>
        </div>
        {price.annual && <p className="club-drawer-saving">{price.annual.included} · Save {price.annual.savings} a year</p>}
        <Benefits plan={plan} />
        <button type="button" className="club-change" onClick={() => {change.current = true; close();}}>{copy.change}</button>
        <button type="button" className="club-cta" disabled={!onCheckout}
          aria-describedby={!onCheckout ? "club-offline" : undefined}
          onClick={() => onCheckout?.({...selection})}>{copy.continue} <ArrowUpRight size="1.2em" aria-hidden /></button>
        {!onCheckout && <p id="club-offline">{copy.unavailable}</p>}
      </div>
    </dialog>
  );
}
