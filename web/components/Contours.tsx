// Topographic contour lines, drawn once on the server as plain SVG.
// Each line is a sum of slow sine waves, so the set reads like terrain.

function line(i: number, total: number, w: number, h: number) {
  const base = (h / (total + 1)) * (i + 1);
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 12) {
    const u = x / w;
    const y =
      base +
      Math.sin(u * 6.2 + i * 0.21) * 26 +
      Math.sin(u * 13.7 - i * 0.13) * 9 +
      Math.sin(u * 2.4 + i * 0.07) * 60 * Math.sin(i / total * Math.PI);
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
}

export default function Contours({ lines = 42, className = "" }: { lines?: number; className?: string }) {
  const w = 1600;
  const h = 900;
  return (
    <svg className={`contours ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <path
          key={i}
          d={line(i, lines, w, h)}
          fill="none"
          stroke={i % 7 === 3 ? "rgba(198,166,107,0.55)" : "rgba(242,239,232,0.16)"}
          strokeWidth={i % 7 === 3 ? 1.1 : 0.7}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
