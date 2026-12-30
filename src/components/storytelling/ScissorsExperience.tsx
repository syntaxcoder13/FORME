import { preload } from "react-dom";

function Blade({ side }: { side: "front" | "back" }) {
  return (
    <div className={`blade blade-${side}`}>
      <div className="steel blade-edge" />
      <div className="steel blade-ring" />
    </div>
  );
}

export function ScissorsExperience() {
  preload("/images/blade.png", { as: "image" });
  return (
    <div className="scissors" aria-hidden="true">
      <Blade side="back" />
      <Blade side="front" />
      <div className="steel screw" />
    </div>
  );
}
