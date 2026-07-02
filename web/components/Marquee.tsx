const ITEMS = [
  "Minerals & Gold",
  "East Africa",
  "Headquartered in Nairobi",
  "Gold Leaching & Processing",
  "Gold Deals & Trading",
  "Verified, Traceable Trade",
  "Kenya · Tanzania · Uganda · DR Congo · Sudan",
];

export default function Marquee() {
  const track = [...ITEMS, ...ITEMS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {track.map((item, i) => (
          <span key={i}>
            <span className="mq">{item}</span>
            <span className="sep">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
