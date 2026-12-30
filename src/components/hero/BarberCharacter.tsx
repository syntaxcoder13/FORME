import Image from "next/image";

export function BarberCharacter() {
  return (
    <div className="portrait absolute pointer-events-none select-none">
      <div className="portrait-camera">
        <div className="portrait-motion">
          {/* The camera fills more than the viewport during the close-up. */}
          <Image
            src="/images/barber.png"
            alt="A winking barber in an orange apron holding open scissors"
            width={1254}
            height={1254}
            sizes="min(1254px, 194svh, 395vw)"
            quality={96}
            preload
            fetchPriority="high"
            className="block w-full h-auto"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
