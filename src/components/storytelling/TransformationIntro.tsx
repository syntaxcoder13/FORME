import { TransformationSection } from "../transformation/TransformationSection";

export function TransformationIntro() {
  return (
    <section className="transformation" aria-labelledby="makeover-title">
      <h2 id="makeover-title"><em>The transformation.</em></h2>
      <TransformationSection />
    </section>
  );
}
