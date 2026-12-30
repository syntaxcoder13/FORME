// Percent anchors, resting angles and individual strand lengths. The first
// seven form a balanced portrait composition on their own.
const strands = [
  [9, 31, 33, 24], [34, 73, -38, 31], [75, 28, 65, 17],
  [89, 68, 118, 25], [55, 36, 152, 20], [60, 66, 10, 30],
  [18, 60, 80, 19], [23, 25, 145, 27], [8, 74, 69, 20],
  [71, 77, -23, 27], [84, 21, 23, 30], [43, 23, 53, 22],
  [49, 80, 134, 22], [96, 34, 157, 19], [31, 38, -32, 21],
];

export function HairParticles() {
  return (
    <div className="strands" aria-hidden="true">
      {strands.map(([left, top, tilt, size], i) => (
        <div className="strand" key={left} style={{ left: left + "%", top: top + "%", width: size }}>
          <svg viewBox="0 0 32 12" style={{ rotate: tilt + "deg" }}>
            <path d={`M1 10 Q${12 + i % 8} ${i % 4 - 3} 31 5`} fill="none" stroke="currentColor" />
          </svg>
        </div>
      ))}
    </div>
  );
}
