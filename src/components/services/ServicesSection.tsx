import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Clock3 } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { priceFrom, services } from "@/lib/services/services";
import { goToServices, useScroller } from "../providers/SmoothScrollProvider";
import { ProductShowcase } from "./ProductShowcase";
import { ServiceDrawer } from "./ServiceDrawer";

export interface ServiceControls {
  scroll: (index: number, moved: boolean) => void;
  visible: (value: boolean) => void;
  preload: () => void;
}

export function ServicesSection({ controls }: { controls: Ref<ServiceControls> }) {
  const scroller = useScroller();
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [drawer, setDrawer] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(false);
  const [onscreen, setOnscreen] = useState(false);
  const selection = useRef<{ scroll: number; hover?: number; keyboard?: number; explicit?: number }>({ scroll: 0 });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const service = services[active];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnscreen(entry.isIntersecting));
    observer.observe(root.current!);
    const load = window.setTimeout(() => setLoaded(true), 1600);
    return () => { observer.disconnect(); clearTimeout(load); };
  }, []);

  function update() {
    const state = selection.current;
    setActive(state.hover ?? state.keyboard ?? state.explicit ?? state.scroll);
  }
  useImperativeHandle(controls, () => ({
    scroll(index, moved) {
      if (root.current?.querySelector("dialog[open]")) return;
      const state = selection.current;
      if (!moved && state.scroll === index) return;
      if (state.scroll !== index || state.hover != null || state.keyboard != null || state.explicit != null) {
        selection.current = { scroll: index };
        setActive(index);
      }
    },
    visible: setShown,
    preload: () => setLoaded(true),
  }), []);

  function select(index: number) {
    selection.current = { scroll: selection.current.scroll, explicit: index };
    setActive(index);
  }
  function open(index: number, opener: HTMLButtonElement) {
    opener.focus({ preventScroll: true });
    select(index);
    setDrawer(index);
  }
  function step(dir: number) {
    select((active + dir + services.length) % services.length);
  }
  const visible = shown && onscreen && drawer === null;

  return (
    <section id="services" className="rituals" ref={root} tabIndex={-1}
      data-visible={visible || undefined} aria-labelledby="rituals-heading">
      <header className="ritual-bar">
        <span>04 / Services</span>
        <button className="skip-rituals" type="button" onClick={() => goToServices(scroller.current, true)}>
          Skip sequence <ArrowDown size={15} aria-hidden />
        </button>
        <span className="wordmark">FORME®</span>
      </header>
      <div className="ritual-layout">
        <h2 id="rituals-heading"><span><span>Our</span></span>{" "}<span><em>Rituals.</em></span></h2>
        <div className="ritual-preview">
          <div className="tool-stage"
            onTouchStart={e => {
              const point = e.touches[0];
              touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
            }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={e => {
              if (!touch.current) return;
              const dx = e.changedTouches[0].clientX - touch.current.x;
              const dy = e.changedTouches[0].clientY - touch.current.y;
              touch.current = null;
              if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.4)) step(dx < 0 ? 1 : -1);
            }}>
            <button type="button" className="tool-prev" aria-label="Previous ritual" onClick={() => step(-1)}><ArrowLeft /></button>
            <ProductShowcase active={active} visible={visible} loaded={loaded} />
            <button type="button" className="tool-next" aria-label="Next ritual" onClick={() => step(1)}><ArrowRight /></button>
          </div>
          <div className="service-details" aria-live="polite" aria-atomic="true">
            <h3><span>{service.number} / 07</span> {service.name}</h3>
            <div className="copy-mask"><p key={service.id}>{service.description}</p></div>
            <div className="ritual-actions">
              <div className="meta-mask">
                <div key={service.id}>
                  <span><Clock3 size="1.12em" aria-hidden />{service.duration}</span>
                  <span>{priceFrom(service.price)}</span>
                </div>
              </div>
              <button type="button" className="ritual-cta" aria-haspopup="dialog"
                onClick={e => open(active, e.currentTarget)}>
                <span>Book this ritual</span><span>View details</span><ArrowUpRight size="1.2em" aria-hidden />
              </button>
            </div>
          </div>
        </div>
        <div className="ritual-list" role="group" aria-label="Explore services"
          onPointerLeave={() => { selection.current.hover = undefined; update(); }}
          onKeyDown={e => {
            const rows = Array.from(e.currentTarget.querySelectorAll("button"));
            const i = rows.indexOf(document.activeElement as HTMLButtonElement);
            const index = { ArrowDown: (i + 1) % rows.length, ArrowUp: (i + rows.length - 1) % rows.length,
              Home: 0, End: rows.length - 1 }[e.key];
            if (index === undefined) return;
            e.preventDefault();
            rows[index].focus({ preventScroll: !!root.current?.dataset.sequence });
          }}>
          <i className="ritual-star" aria-hidden style={{ top: (active + .5) / services.length * 100 + "%" }} />
          {services.map(({ id, number, name }, index) => (
            <button key={id} type="button" className="ritual-row" aria-haspopup="dialog"
              aria-current={active === index ? "true" : undefined}
              onPointerMove={e => {
                if (e.pointerType !== "mouse" || selection.current.hover === index) return;
                selection.current.hover = index;
                update();
              }}
              onFocus={e => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                selection.current.hover = undefined;
                selection.current.keyboard = index;
                update();
              }}
              onBlur={() => { selection.current.keyboard = undefined; update(); }}
              onClick={e => open(index, e.currentTarget)}>
              <span className="row-mask"><span className="row-content">
                <span className="row-number">{number}</span>
                <span className="row-name">{name}</span>
                <ArrowUpRight aria-hidden strokeWidth={1.3} />
              </span></span>
              <span className="row-rule" />
            </button>
          ))}
        </div>
      </div>
      {drawer !== null && <ServiceDrawer index={drawer} close={() => setDrawer(null)} />}
    </section>
  );
}
