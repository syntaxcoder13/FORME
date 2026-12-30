"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { useMembershipEntrance } from "@/hooks/useMembershipEntrance";
import { billing, clubCopy as copy, featured, plans, tiers, type Billing, type Checkout, type Selection } from "@/lib/membership/plans";
import { quote } from "@/lib/membership/pricing";
import { MembershipDeck } from "./MembershipDeck";
import { MembershipDrawer, Benefits } from "./MembershipDrawer";

function Choices<T extends string>({items, value, choose, label, className}: {
  items: {id:T; name:string}[]; value:T; choose:(id:T)=>void; label:string; className:string;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const group = root.current!;
    const active = group.querySelector<HTMLElement>('[aria-checked="true"]')!;
    const align = () => {
      group.style.setProperty("--marker-x",active.offsetLeft + "px");
      group.style.setProperty("--marker-w",active.offsetWidth + "px");
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(group);
    observer.observe(active);
    return () => observer.disconnect();
  },[value]);

  function move(e:KeyboardEvent, i:number) {
    const count = items.length;
    const keys:Record<string,number> = {ArrowLeft:(i+count-1)%count, ArrowRight:(i+1)%count,
      ArrowUp:(i+count-1)%count, ArrowDown:(i+1)%count, Home:0, End:count-1};
    const index = keys[e.key];
    if (typeof index !== "number") return;
    e.preventDefault();
    choose(items[index].id);
    root.current!.querySelectorAll("button")[index].focus({preventScroll:true});
  }
  return (
    <div ref={root} className={className} role="radiogroup" aria-label={label}>
      <i aria-hidden="true" />
      {items.map(({id,name},i) => (
        <button type="button" key={id} role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1}
          onKeyDown={e => move(e,i)} onClick={() => choose(id)}>
          {name}{id === featured && <small>{copy.recommended}</small>}
        </button>
      ))}
    </div>
  );
}

const intervals = (Object.keys(billing) as Billing[]).map(id => ({id,name:billing[id]}));
const initial:Selection = {planId:featured,billingInterval:"monthly"};

function Amount({choice, old = false}: {choice:Selection; old?:boolean}) {
  const price = quote(choice);
  return <span className={old ? "club-out" : "club-in"} aria-hidden={old}>
    <strong>{price.amount}</strong> {price.period}
  </span>;
}

export function MembershipSection({onCheckout}: {onCheckout?: Checkout}) {
  const root = useRef<HTMLDivElement>(null);
  const [{current,previous},setChoice] = useState<{current:Selection;previous?:Selection}>({current:initial});
  const [open,setOpen] = useState(false);
  useMembershipEntrance(root);
  const {planId,billingInterval} = current;
  const price = quote(current);
  const plan = plans[planId];
  function update(change:Partial<Selection>) {
    setChoice(state => {
      const next = {...state.current,...change};
      if (next.planId === state.current.planId && next.billingInterval === state.current.billingInterval) return state;
      return {previous:state.current, current:next};
    });
  }

  return (
    <div className="club-chapter" ref={root}>
      <section className="club" id="membership" aria-labelledby="club-title">
        <header className="club-bar"><span>{copy.chapter}</span><span className="wordmark">FORME®</span></header>
        <div className="club-intro">
          <h2 id="club-title"><span>{copy.title} <em>{copy.italic}</em><i aria-hidden="true" /></span></h2>
          <p>{copy.line}</p><p>{copy.description}</p>
        </div>
        <MembershipDeck active={planId} select={id => update({planId:id})} />
        <Choices className="club-selector" label="Membership tier" items={tiers} value={planId}
          choose={id => update({planId:id})} />
        <div className="club-offer">
          <Choices className="club-billing" label="Billing interval" items={intervals} value={billingInterval}
            choose={id => update({billingInterval:id})} />
          <div className="club-price" aria-live="polite" aria-atomic="true">
            <span className="sr-only">{plan.name} {billing[billingInterval]} </span>
            <div className="club-amount" key={planId + billingInterval}>
              {previous && <Amount choice={previous} old />}
              <Amount choice={current} />
            </div>
            <div className="club-saving">
              {price.annual && <><b>{price.annual.included}</b><span>Equivalent to {price.annual.equivalent}/month · Save {price.annual.savings} a year</span></>}
            </div>
          </div>
          <Benefits plan={plan} key={plan.id} />
          <div className="club-magnet">
            <button type="button" className="club-cta" aria-haspopup="dialog"
              aria-label={copy.action + " — " + plan.name + ", " + billing[billingInterval]} onClick={() => setOpen(true)}>
              {copy.action} <ArrowUpRight size="1.2em" aria-hidden />
            </button>
          </div>
          <small className="club-demo">{copy.preview}</small>
        </div>
        {open && <MembershipDrawer selection={current} close={() => setOpen(false)} onCheckout={onCheckout} />}
      </section>
    </div>
  );
}
