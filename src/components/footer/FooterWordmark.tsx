import { FOOTER_GLYPHS } from "@/lib/footer/footerConfig";

// Uses exact Anton.ttf advance widths so the oversized wordmark fills ~94vw
// behind the character with zero horizontal distortion.
export function FooterWordmark() {
  return (
    <div className="ft-wordmark-wrap" aria-hidden="true">
      <div className="ft-wordmark-parallax">
        <div className="ft-wordmark-track">
          {FOOTER_GLYPHS.map(({ letter, width }) => (
            <span className="ft-letter-mask" key={letter} style={{ flexGrow: width }}>
              <svg
                className="ft-letter-svg"
                viewBox={`0 0 ${width} 1792`}
                preserveAspectRatio="xMidYMax meet"
                fontSize="2048"
              >
                <text x={width / 2} y="1776" textAnchor="middle">{letter}</text>
              </svg>
            </span>
          ))}
          <span className="ft-letter-mask ft-reg-mask">
            <span className="ft-reg">®</span>
          </span>
        </div>
      </div>
    </div>
  );
}
