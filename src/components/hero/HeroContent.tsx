import Image from "next/image";
import { AnimatedLink } from "../ui/AnimatedLink";

export function HeroContent() {
  return (
    <div className="editorial absolute">
      <div className="spark-frame">
        <div className="spark">
          <Image src="/icons/star.svg" width={100} height={100} alt="" className="size-full" />
        </div>
      </div>
      <h2>
        <span className="line-mask"><span>Good hair.</span></span>{" "}
        <span className="line-mask"><em>Great company.</em></span>
      </h2>
      <div className="explore-frame"><AnimatedLink explore>Explore services</AnimatedLink></div>
    </div>
  );
}
