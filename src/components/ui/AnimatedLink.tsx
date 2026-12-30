import { ArrowUpRight } from "lucide-react";
import { scrollToSection, useScroller } from "../providers/SmoothScrollProvider";

// Pending destinations remain discoverable without routing to a dead URL.
export function AnimatedLink({ children, explore = false, target }: {
  children: string; explore?: boolean; target?: "services" | "artists" | "studio" | "booking";
}) {
  const scroller = useScroller();
  const section = explore ? "services" : target;
  if (section) return (
    <a className={explore ? "animated-link explore" : "animated-link"} href={"#" + section}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== "#" + section) history.pushState(null, "", "#" + section);
        scrollToSection(scroller.current, section);
      }}>
      <span className="link-label inline-flex items-center">
        {children}
        {explore && <ArrowUpRight aria-hidden size="1.1em" strokeWidth={2.2} />}
      </span>
    </a>
  );
  return (
    <span
      role="link"
      aria-disabled="true"
      tabIndex={0}
      className="pending animated-link"
    >
      <span className="link-label inline-flex items-center">{children}</span>
      <span className="pending-note">Coming soon</span>
    </span>
  );
}
