import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { priceFrom, services, webp } from "@/lib/services/services";
import { useOptionalBooking } from "@/context/BookingContext";
import { useScroller } from "../providers/SmoothScrollProvider";

export function ServiceDrawer({ index, close }: { index: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useScroller();
  const booking = useOptionalBooking();
  const service = services[index];

  useLayoutEffect(() => {
    const node = dialog.current!;
    const html = document.documentElement;
    const oldOverflow = html.style.overflow;
    const oldGutter = html.style.scrollbarGutter;
    const opener = document.activeElement;
    const lenis = scroller.current;
    lenis?.stop();
    if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      html.style.overflow = oldOverflow;
      html.style.scrollbarGutter = oldGutter;
      lenis?.start();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [scroller]);

  return (
    <dialog className="ritual-drawer" ref={dialog} data-lenis-prevent=""
      aria-labelledby="ritual-name" aria-describedby="ritual-description"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="drawer-content">
        <header>
          <span>Ritual / {service.number}</span>
          <button type="button" aria-label="Close details" onClick={close}><X strokeWidth={1.5} /></button>
        </header>
        <Image unoptimized src={webp(service.image)} alt={service.alt} width={1254} height={1254} />
        <h2 id="ritual-name">{service.name}</h2>
        <p id="ritual-description">{service.description}</p>
        <div className="drawer-meta"><span>{service.duration}</span><span>{priceFrom(service.price)}</span></div>
        <h3>What’s included</h3>
        <ul>{service.includes.map(item => <li key={item}>{item}</li>)}</ul>
        <button
          type="button"
          className="ritual-cta"
          onClick={() => {
            close();
            if (booking) {
              window.requestAnimationFrame(() => {
                booking.openBooking({ serviceIds: [service.id], source: "service-drawer" });
              });
            }
          }}
        >
          Book this ritual <ArrowUpRight size={19} />
        </button>
      </div>
    </dialog>
  );
}
