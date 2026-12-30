import { ArrowDown } from "lucide-react";
import { HairParticles } from "./HairParticles";
import { ScissorsExperience } from "./ScissorsExperience";

// Native Anton advances, in the same font units as the hero lettering.
const letters = [
  ["P", 0, 967], ["R", 967, 976], ["E", 1943, 843],
  ["C", 2786, 971], ["I", 3757, 464], ["S", 4221, 945],
  ["I", 5166, 464], ["O", 5630, 996], ["N", 6626, 1020],
] as const;

function Paper({ side }: { side: "upper" | "lower" }) {
  return (
    <div className={`paper paper-${side}`} aria-hidden="true">
      <svg className="precision-word" viewBox="0 0 7646 1792" preserveAspectRatio="none" fontSize="2048">
        {letters.map(([letter, x, width]) => (
          <text key={x} x={x} y="1776" textLength={width} lengthAdjust="spacingAndGlyphs">
            {letter}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function PrecisionSection() {
  return (
    <section className="precision" aria-labelledby="craft">
      <h2 id="craft" className="sr-only">The Art of Precision</h2>
      <Paper side="lower" />
      <Paper side="upper" />
      <div className="incision" aria-hidden="true" />
      <div className="craft-top">
        <span>02 / THE CRAFT</span>
        <span className="wordmark">FORME®</span>
      </div>
      <div className="craft-bottom">
        <p>Every detail matters.</p>
        <span className="cut-cue" aria-hidden="true">SCROLL TO CUT <ArrowDown size="1.3em" /></span>
      </div>
      <HairParticles />
      <ScissorsExperience />
    </section>
  );
}
