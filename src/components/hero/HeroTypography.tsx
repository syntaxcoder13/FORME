// Advance widths from Anton.ttf in its native 2048-unit em. The O overshoots
// the 1760-unit cap height by 16 units above and below the other letters.
const glyphs = [
  ["F", 0, 817],
  ["O", 817, 996],
  ["R", 1813, 976],
  ["M", 2789, 1528],
  ["E", 4317, 843],
] as const;

export function HeroTypography() {
  return (
    <h1 id="brand" className="hero-type absolute">
      <span className="sr-only">FORME®</span>
      <svg
        aria-hidden="true"
        viewBox="20 0 5117 1792"
        preserveAspectRatio="none"
        className="block size-full overflow-hidden fill-current"
        fontSize="2048"
      >
        {glyphs.map(([letter, x, width]) => (
          <g key={x}>
            <text x={x} y="1776" textLength={width} lengthAdjust="spacingAndGlyphs">
              {letter}
            </text>
          </g>
        ))}
      </svg>
    </h1>
  );
}
