import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { artwork, tiers, type Plan, type PlanId } from "@/lib/membership/plans";
import { useCardSelection } from "@/hooks/useCardSelection";

export function Art({plan, shine = false}: {plan: Plan; shine?: boolean}) {
  const [x,y,w,h] = plan.bounds;
  const style = {
    width: artwork.width / w * 100 + "%", top: -y / h * 100 + "%", left: -x / w * 100 + "%",
  };
  return (
    <span className="club-face" style={{aspectRatio: w + "/" + h}}>
      <span className="club-art" style={style}>
        <Image unoptimized src={plan.image.replace(".png",".webp")} {...artwork} draggable={false}
          alt={plan.name + " membership card in " + plan.material}
          onLoad={event => {
            const img = event.currentTarget;
            if (shine) img.parentElement?.style.setProperty("--silhouette", 'url("' + img.currentSrc + '")');
          }}
          onError={event => {
            const img = event.currentTarget;
            if (img.getAttribute("src") !== plan.image) img.src = plan.image;
          }} />
        {shine && <span className="club-light"><i /><b /></span>}
      </span>
    </span>
  );
}

export function MembershipDeck({active, select}: {active: PlanId; select: (id: PlanId) => void}) {
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<{x: number; y: number} | null>(null);
  const suppress = useRef(0);
  useCardSelection(root, active);
  return (
    <div className="club-deck" ref={root}
      onTouchStart={e => {
        const touch = e.touches[0];
        start.current = e.touches.length === 1 ? {x: touch.clientX, y: touch.clientY} : null;
      }}
      onTouchCancel={() => {start.current = null;}}
      onTouchEnd={e => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.x;
        const dy = e.changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
        suppress.current = performance.now() + 350;
        const index = tiers.findIndex(plan => plan.id === active);
        select(tiers[(index + (dx < 0 ? 1 : -1) + tiers.length) % tiers.length].id);
      }}>
      <div className="club-stack">
        {tiers.map((plan,i) => (
          <div className="club-place" data-tier={plan.id} key={plan.id}
            style={{"--slot": i - 1, "--front": i === 1 ? 1 : 0, zIndex: i === 1 ? 3 : i === 0 ? 1 : 2} as CSSProperties}>
            <div className="club-rise">
              <span className="club-shadow" />
              <button type="button" className="club-card" tabIndex={-1} aria-pressed={active === plan.id}
                aria-label={"Select " + plan.name} onClick={() => {
                  if (performance.now() > suppress.current) select(plan.id);
                }}>
                <span className="club-tilt"><Art plan={plan} shine /></span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
