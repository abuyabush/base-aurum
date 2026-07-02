import Reveal from "./Reveal";

export default function StatStrip({ stats }: { stats: { n: string; l: string }[] }) {
  return (
    <section className="stat-strip">
      <div className="container">
        {stats.map((s, i) => (
          <Reveal key={s.n} index={i} className="s">
            <div className="n">{s.n}</div>
            <div className="l">{s.l}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
