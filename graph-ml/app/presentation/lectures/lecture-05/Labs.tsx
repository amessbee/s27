import { useState } from "react";
import { GraphFigure, neighbors } from "../../shared/graph-ml/GraphFigure";
import { fridayGraph, papers } from "../../shared/graph-ml/citationGraph";

export const archive = {
  ...fridayGraph,
  directed: false,
  name: "Friday's undirected archive. P touches Q, C and B. C also touches B.",
};
const example = [3, 0, 1, 2, 0, 3];

export function Walk() {
  const [walk, setWalk] = useState([3]);
  const here = walk[walk.length - 1];
  const exits = neighbors(archive, here);
  function step() {
    const next = exits[Math.floor(Math.random() * exits.length)];
    setWalk([...walk, next]);
  }
  return (
    <div className="gml-split">
      <GraphFigure graph={archive} labels={papers} active={new Set([here])} />
      <div className="walk-stack">
        <h3 aria-live="polite">{walk.map((i) => papers[i]).join(" → ")}</h3>
        <p className="gml-caption">
          From {papers[here]}: {exits.map((i) => papers[i]).join(", ")}. Each
          has chance 1/{exits.length}.
        </p>
        <div className="gml-actions">
          <button onClick={step} disabled={walk.length >= 6}>
            Draw next paper
          </button>
          <button onClick={() => setWalk([3])}>Restart at Q</button>
        </div>
      </div>
    </div>
  );
}

export function WindowLab() {
  const [center, setCenter] = useState(2);
  const [radius, setRadius] = useState(1);
  const isContext = (i: number) =>
    i !== center && Math.abs(i - center) <= radius;
  const contexts = example.filter((_, i) => isContext(i));
  return (
    <div className="walk-stack">
      <div
        className="gml-actions walk-tokens"
        aria-label="Choose a center position"
      >
        {example.map((paper, i) => (
          <button
            key={i}
            aria-label={"Position " + (i + 1) + ", " + papers[paper]}
            aria-pressed={i === center}
            data-context={isContext(i)}
            onClick={() => setCenter(i)}
          >
            {papers[paper]}
            <small>{i + 1}</small>
          </button>
        ))}
      </div>
      <div className="gml-actions">
        {[1, 2].map((w) => (
          <button
            key={w}
            aria-pressed={radius === w}
            onClick={() => setRadius(w)}
          >
            Radius {w}
          </button>
        ))}
      </div>
      <p className="gml-equation" aria-live="polite">
        Center {papers[example[center]]} predicts{" "}
        {contexts.map((i) => papers[i]).join(", ")}
      </p>
    </div>
  );
}

const contextVectors = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
];
export function Training() {
  const [[x, y], setVector] = useState([0, 0]);
  const logits = contextVectors.map(([a, b]) => a * x + b * y);
  const max = Math.max(...logits);
  const weights = logits.map((s) => Math.exp(s - max));
  const total = weights.reduce((a, b) => a + b, 0);
  const probabilities = weights.map((v) => v / total);
  function train(context: number) {
    const expected = [0, 1].map((axis) =>
      contextVectors.reduce((sum, v, i) => sum + probabilities[i] * v[axis], 0),
    );
    setVector([
      x + contextVectors[context][0] - expected[0],
      y + contextVectors[context][1] - expected[1],
    ]);
  }
  return (
    <div className="gml-split">
      <div className="walk-stack">
        <h3 aria-live="polite">
          z(C) = ({x.toFixed(2)}, {y.toFixed(2)})
        </h3>
        <div className="gml-actions">
          {[0, 2, 3].map((i) => (
            <button onClick={() => train(i)} key={i}>
              Train on {papers[i]}
            </button>
          ))}
          <button onClick={() => setVector([0, 0])}>Reset</button>
        </div>
        <p className="gml-caption">
          Context vectors stay fixed. Each button supplies one observed context
          for C.
        </p>
      </div>
      <div aria-live="polite">
        {probabilities.map((v, i) => (
          <div className="walk-bar" key={i}>
            <b>{papers[i]}</b>
            <span>
              <i style={{ width: 100 * v + "%" }} />
            </span>
            <output>{v.toFixed(3)}</output>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Bias() {
  const [p, setP] = useState(1),
    [q, setQ] = useState(1);
  const previous = 1,
    current = 0,
    choices = neighbors(archive, current);
  const weights = choices.map((i) =>
    i === previous
      ? 1 / p
      : neighbors(archive, previous).includes(i)
        ? 1
        : 1 / q,
  );
  const total = weights.reduce((sum, w) => sum + w, 0);
  return (
    <div className="gml-split">
      <div className="walk-stack">
        <div className="gml-actions">
          <b>p</b>
          {[0.5, 1, 2].map((v) => (
            <button
              key={v}
              aria-label={"p = " + v}
              aria-pressed={p === v}
              onClick={() => setP(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="gml-actions">
          <b>q</b>
          {[0.5, 1, 2].map((v) => (
            <button
              key={v}
              aria-label={"q = " + v}
              aria-pressed={q === v}
              onClick={() => setQ(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <p className="gml-caption">
          C → P → ? &nbsp; Return weight 1/p, nearby weight 1, outward weight
          1/q.
        </p>
      </div>
      <div aria-live="polite">
        {choices.map((i, j) => (
          <div className="walk-bar" key={i}>
            <b>{papers[i]}</b>
            <span>
              <i style={{ width: (100 * weights[j]) / total + "%" }} />
            </span>
            <output>{(weights[j] / total).toFixed(3)}</output>
          </div>
        ))}
      </div>
    </div>
  );
}
