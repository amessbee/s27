import { useState } from "react";
import { GraphFigure, type GraphData } from "../../shared/graph-ml/GraphFigure";
import { fridayGraph, papers } from "../../shared/graph-ml/citationGraph";

const friday = {
  ...fridayGraph,
  directed: false,
  name: "Friday's undirected triangle with Q linked to P",
};
const coarse: GraphData = {
  name: "Triangle bundle T adjacent to Q",
  points: [
    [230, 104],
    [95, 104],
  ],
  edges: [[0, 1]],
};
// Exact eigenpairs of Friday's combinatorial Laplacian, in paper order P,C,B,Q.
const modes = [
  { lambda: 0, vector: [1, 1, 1, 1] },
  { lambda: 1, vector: [0, 1, 1, -2] },
  { lambda: 3, vector: [0, 1, -1, 0] },
  { lambda: 4, vector: [-3, 1, 1, 1] },
].map(({ lambda, vector }) => ({
  lambda,
  u: vector.map((x) => x / Math.hypot(...vector)),
}));

function Select({
  labels,
  selected,
  choose,
}: {
  labels: string[];
  selected: number;
  choose: (i: number) => void;
}) {
  return (
    <div className="gml-actions">
      {labels.map((label, i) => (
        <button
          key={label}
          aria-pressed={selected === i}
          onClick={() => choose(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function Views() {
  const [v, set] = useState(0);
  return (
    <div className="gml-split">
      <GraphFigure graph={v ? friday : fridayGraph} labels={papers} />
      <div className="spectral-stack">
        <Select
          labels={["Citation directions", "Undirected links"]}
          selected={v}
          choose={set}
        />
        <h3>{v ? "Degrees of C and B" : "Friday PageRank"}</h3>
        <p className="gml-detail">
          {v
            ? "C and B each touch two papers. Swapping them preserves every link."
            : "C gets 0.226 and B gets 0.407. The reader follows the arrowheads with probability 0.8."}
        </p>
      </div>
    </div>
  );
}
export function Signal() {
  const [active, set] = useState<Set<number>>(() => new Set([2]));
  const crossed = friday.edges.filter(
    ([i, j]) => active.has(i) !== active.has(j),
  );
  function toggle(i: number) {
    set((old) => {
      const n = new Set(old);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  }
  return (
    <div className="gml-split">
      <figure>
        <GraphFigure
          graph={friday}
          labels={papers}
          active={active}
          onPick={toggle}
        />
        <figcaption>Filled paper = 1. Open paper = 0.</figcaption>
      </figure>
      <div className="spectral-stack" aria-live="polite">
        <h3>Energy = {crossed.length}</h3>
        <p className="gml-detail">
          {crossed.length
            ? "Crossing edges: " +
              crossed.map(([i, j]) => papers[i] + "-" + papers[j]).join(", ")
            : "All endpoints agree."}
        </p>
        <div className="gml-actions">
          <button onClick={() => set(new Set())}>Clear marks</button>
        </div>
      </div>
    </div>
  );
}

export function Embedding() {
  const [dim, setDim] = useState(0),
    [flip, setFlip] = useState(false);
  const coords = papers.map((name, i) => ({
    name,
    x: modes[1].u[i] * (flip ? -1 : 1),
    y: dim ? modes[2].u[i] : 0,
  }));
  const points = dim
    ? coords
    : [coords[0], { ...coords[1], name: "C, B" }, coords[3]];
  return (
    <div className="gml-split">
      <figure>
        <svg
          className="gml-diagram"
          viewBox="0 0 370 210"
          role="img"
          aria-label={
            dim
              ? "Two-dimensional embedding with C above B"
              : "One-dimensional embedding with C and B together"
          }
        >
          <g stroke="currentColor" opacity=".5">
            <line x1="50" y1="106" x2="325" y2="106" />
            {dim > 0 && <line x1="185" y1="14" x2="185" y2="199" />}
          </g>
          {points.map(({ x, y, name }) => (
            <g
              key={name}
              transform={
                "translate(" + (185 + 124 * x) + " " + (106 - 124 * y) + ")"
              }
            >
              <circle r="6" fill="var(--gml-accent)" />
              <text x="9" y="-5" fill="currentColor" fontSize="15">
                {name}
              </text>
            </g>
          ))}
          <text x="330" y="110" fontSize="14" fill="currentColor">
            u₂
          </text>
          {dim > 0 && (
            <text x="169" y="16" fontSize="14" fill="currentColor">
              u₃
            </text>
          )}
        </svg>
        <figcaption>Both axes use the same unit length.</figcaption>
      </figure>
      <div className="spectral-stack">
        <Select
          labels={["One coordinate", "Two coordinates"]}
          selected={dim}
          choose={setDim}
        />
        <div className="gml-actions">
          <button
            className="gml-quiet"
            aria-pressed={flip}
            onClick={() => setFlip(!flip)}
          >
            Flip first axis
          </button>
        </div>
        <h3 aria-live="polite">
          C-B distance ={" "}
          {Math.hypot(
            coords[1].x - coords[2].x,
            coords[1].y - coords[2].y,
          ).toFixed(3)}
        </h3>
        <p className="gml-caption">
          {dim
            ? "Horizontal = u₂. Vertical = u₃."
            : "Horizontal = u₂. C and B coincide."}
        </p>
      </div>
    </div>
  );
}
export function Heat() {
  const times = [0, 0.25, 1, 4],
    [index, set] = useState(0),
    time = times[index];
  const values = papers.map((_, i) =>
    modes.reduce(
      (s, { lambda, u }) => s + u[i] ** 2 * Math.exp(-time * lambda),
      0,
    ),
  );
  return (
    <div className="gml-split">
      <div className="spectral-stack">
        <h3>Heat time</h3>
        <Select labels={times.map(String)} selected={index} choose={set} />
        <p className="gml-detail">
          Each bar is the diagonal entry of exp(-tL) for that paper.
        </p>
      </div>
      <div aria-live="polite">
        {values.map((x, i) => (
          <div key={papers[i]} className="spectral-bar">
            <b>{papers[i]}</b>
            <span>
              <i style={{ width: 100 * x + "%" }} />
            </span>
            <output>{x.toFixed(3)}</output>
          </div>
        ))}
        <p className="gml-caption">
          Mean return ={" "}
          {(values.reduce((a, b) => a + b, 0) / values.length).toFixed(3)}
        </p>
      </div>
    </div>
  );
}
export function Compression() {
  const [level, set] = useState(0),
    graph = level ? coarse : friday;
  return (
    <div className="gml-split">
      <GraphFigure graph={graph} labels={level ? ["T", "Q"] : papers} />
      <div className="spectral-stack">
        <Select
          labels={["Original", "Bundle triangle"]}
          selected={level}
          choose={set}
        />
        <h3>
          {graph.points.length} vertices, {graph.edges.length}{" "}
          {graph.edges.length === 1 ? "edge" : "edges"}
        </h3>
        <p className="gml-detail" aria-live="polite">
          Triangle count = {level ? 0 : 1}
        </p>
        <p className="gml-caption">
          {level
            ? "T contains P, C and B."
            : "P, C and B form the only triangle."}
        </p>
      </div>
    </div>
  );
}
