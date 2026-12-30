import { ArrowDown } from "lucide-react";

export function ScrollIndicator() {
  return (
    <span aria-hidden="true" className="hint-frame absolute">
      <span className="scroll-hint flex items-center gap-[0.22em]">
        Scroll <ArrowDown size="1em" strokeWidth={2} />
      </span>
    </span>
  );
}
