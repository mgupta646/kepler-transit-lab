import { useState, useEffect } from "react";
import { train, metrics, type Score } from "./engine";
import { Stats, Range, pct, Export } from "./ui";
export default function App() {
  const [rows, set] = useState<Score[]>([]),
    [step, report] = useState(0),
    [cut, change] = useState(70),
    [errors, filter] = useState(false);
  useEffect(() => {
    fetch("./kepler.json")
      .then((r) => r.json())
      .then((data) => train(data, report))
      .then(set)
      .catch(() => report(-1));
  }, []);
  const m = metrics(rows, cut / 100);
  if (!rows.length)
    return (
      <section>
        <h2>
          {step < 0
            ? "Training failed. Reload to retry."
            : "Training on Kepler observations"}
        </h2>
        <progress max={12} value={Math.max(0, step)} /> Epoch {step} of 12
      </section>
    );
  return (
    <>
      <Stats
        items={{
          "Signals selected": m.chosen.length,
          Precision: pct(m.precision),
          Recall: pct(m.recall),
          "Selection baseline": pct(m.base),
        }}
      />
      <div className="grid">
        <section>
          <h2>Review threshold</h2>
          <Range
            label="Minimum model score"
            value={cut}
            set={change}
            min={0}
            max={100}
            unit="%"
          />
          <p>
            Review {m.chosen.length} of {rows.length} objects to recover{" "}
            {m.hits} of {m.total} confirmed planets. The baseline selects every
            signal.
          </p>
          <h3>Score distribution</h3>
          <div className="hist">
            {Array.from({ length: 20 }, (_, i) => {
              const bin = rows.filter(
                (r) => Math.min(19, Math.floor(r.p * 20)) === i,
              );
              return (
                <i
                  key={i}
                  title={i * 5 + "% • " + bin.length + " objects"}
                  style={{
                    height: Math.sqrt(bin.length / rows.length) * 160 + "%",
                    opacity: i * 5 < cut ? 0.25 : 1,
                  }}
                />
              );
            })}
          </div>
          <small>0%　 ·　 Each bar spans five points　 ·　 100%</small>
        </section>
        <section>
          <h2>Observation queue</h2>
          <label>
            <input
              type="checkbox"
              checked={errors}
              onChange={(e) => filter(e.target.checked)}
            />{" "}
            Show only false positives
          </label>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Kepler ID</th>
                  <th>Days</th>
                  <th>Score</th>
                  <th>Archive</th>
                </tr>
              </thead>
              <tbody>
                {m.chosen
                  .filter((r) => !errors || !r.y)
                  .slice(0, 10)
                  .map((r) => (
                    <tr key={r.name}>
                      <td>{r.name}</td>
                      <td>{r.period.toFixed(1)}</td>
                      <td>{pct(r.p)}</td>
                      <td>{r.y ? "Confirmed" : "False positive"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <Export data={m.chosen} name="queue" />{" "}
        </section>
      </div>
      <p>
        NASA Exoplanet Archive · Seven transit and stellar features · Scores are
        for retrospective review only. Changing the threshold explores the test
        set.
      </p>
    </>
  );
}
