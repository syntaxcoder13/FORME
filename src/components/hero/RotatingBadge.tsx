import Image from "next/image";

export function RotatingBadge() {
  return (
    <div className="badge-frame absolute aspect-square select-none" role="img" aria-label="Cuts, shaves, style">
      <div className="badge relative size-full">
        <Image className="badge-ring size-full" src="/icons/badge.svg" width={200} height={200} alt="" />
        <Image className="comb absolute" src="/icons/comb.svg" width={80} height={30} alt="" />
      </div>
    </div>
  );
}
