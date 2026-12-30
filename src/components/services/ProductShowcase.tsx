import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { poses } from "@/lib/services/productConfig";
import { services, webp } from "@/lib/services/services";
import { useProductMotion } from "@/hooks/useProductMotion";

function Effects({ id, image }: { id: string; image: string }) {
  if (id === "womens-styling") return (
    <svg className="airflow" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M6 10 Q-3 6 -10 7 T-22 5 M5 14 Q-5 10 -17 11 M4 18 Q-6 15 -11 16 T-24 14" />
    </svg>
  );
  return (
    <>
      {id !== "beard-sculpt" && <div className="tool-glint" style={{ maskImage: "url(" + image + ")" }} />}
      {id === "hair-spa" && <div className="dew"><i /><i /><i /><i /></div>}
      {id === "facial" && <div className="gold"><i /><i /></div>}
    </>
  );
}

export function ProductShowcase({ active, visible, loaded }: {
  active: number; visible: boolean; loaded: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const pose = poses[services[active].id];
  useProductMotion(stage, active, visible);
  return (
    <div className="product-entry" ref={stage} aria-hidden="true">
      <div className="tool-shadow" style={{ width: pose.shadowWidth + "%", opacity: pose.shadowOpacity }} />
      <div className="tool-float">
        <div className="tool-parallax">
          {services.map(({ id, image, alt }, i) => {
            const p = poses[id];
            const style = {
              transformOrigin: p.origin, "--size": p.scale, "--angle": p.rotate + "deg",
              "--x": p.offsetX + "%", "--y": p.offsetY + "%",
            } as CSSProperties;
            return (
              <div key={id} className="tool-layer" data-tool={id} data-current={active === i} style={style}>
                <div className="tool-pose">
                  {(loaded || i === 0 || active === i) && <>
                    <picture>
                      <source type="image/webp" srcSet={webp(image)} />
                      <Image src={image} alt={alt} unoptimized width={1254} height={1254}
                        loading="eager" fetchPriority="low" draggable={false} />
                    </picture>
                    <Effects id={id} image={webp(image)} />
                  </>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
