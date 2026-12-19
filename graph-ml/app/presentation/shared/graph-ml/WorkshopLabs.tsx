"use client";
import { useState } from "react";
import { GraphFigure, neighbors, type GraphData } from "./GraphFigure";
import { fridayGraph, papers } from "./citationGraph";
import { ring, triangles } from "../../lectures/lecture-01/graphs";

export const archive = {
  ...fridayGraph,
  directed: false,
  name: "Undirected Friday archive: P-C-B triangle and Q-P bridge",
};

type PanelProps = {
  graph?: GraphData;
  labels?: readonly (string | number)[];
  focus?: number[];
  children: React.ReactNode;
};
export function Panel({
  graph = archive,
  labels = papers,
  focus = [],
  children,
}: PanelProps) {
  return (
    <div className="gml-split">
      <GraphFigure graph={graph} labels={labels} active={new Set(focus)} />
      <div className="gml-lab-stack">{children}</div>
    </div>
  );
}
export function Buttons({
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
      {labels.map((s, i) => (
        <button key={s} aria-pressed={i === selected} onClick={() => choose(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}
export type Case = {
  label: string;
  result: string;
  why: string;
  focus?: number[];
};
export function Cases({ options }: { options: Case[] }) {
  const [i, set] = useState(0);
  const c = options[i];
  return (
    <Panel focus={c.focus}>
      <Buttons labels={options.map((x) => x.label)} selected={i} choose={set} />
      <output aria-live="polite">{c.result}</output>
      <p className="gml-caption">{c.why}</p>
    </Panel>
  );
}
function EdgeStream() {
  const [k, set] = useState(0);
  const edges = archive.edges.slice(0, k);
  const g = { ...archive, name: `Archive with ${k} revealed edges`, edges };
  let count = 0;
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++)
      for (let l = j + 1; l < 4; l++)
        if (
          neighbors(g, i).includes(j) &&
          neighbors(g, i).includes(l) &&
          neighbors(g, j).includes(l)
        )
          count++;
  return (
    <Panel graph={g}>
      <p className="gml-caption">
        Four papers are known. Edges arrive P-C, P-B, C-B, Q-P.
      </p>
      <Buttons
        labels={["0 edges", "1 edge", "2 edges", "3 edges", "4 edges"]}
        selected={k}
        choose={set}
      />
      <output aria-live="polite">
        {count} {count === 1 ? "triangle" : "triangles"} · degree sum {2 * k}
      </output>
    </Panel>
  );
}
function Diffusion() {
  const [k, set] = useState(0);
  let x = [0, 0, 0, 1];
  for (let r = 0; r < k; r++)
    x = x.map(
      (v, i) => v + neighbors(archive, i).reduce((s, j) => s + x[j] - v, 0) / 4,
    );
  return (
    <Panel focus={x.flatMap((v, i) => (v > 0 ? [i] : []))}>
      <Buttons
        labels={["Start", "1 step", "2 steps", "3 steps"]}
        selected={k}
        choose={set}
      />
      <output aria-live="polite">
        {x.map((v) => Number(v.toFixed(4))).join(" · ")}
      </output>
      <p className="gml-caption">
        P, C, B, Q in order. One step applies I - L/4. Filled papers have
        positive signal.
      </p>
    </Panel>
  );
}
function Normalization() {
  const [rule, set] = useState(2);
  const d = papers.map((_, i) => neighbors(archive, i).length + 1);
  const recv = papers.map((_, i) =>
    i === 3 || neighbors(archive, i).includes(3)
      ? [1, 1 / d[i], 1 / Math.sqrt(d[i] * d[3])][rule]
      : 0,
  );
  return (
    <Panel focus={[3]}>
      <Buttons
        labels={["Sum", "Row mean", "GCN"]}
        selected={rule}
        choose={set}
      />
      <output aria-live="polite">
        {recv.map((v) => Number(v.toFixed(3))).join(" · ")}
      </output>
      <p className="gml-caption">
        P, C, B, Q in order. Input is one at Q. Each paper includes itself.
      </p>
    </Panel>
  );
}
function Sample() {
  const [sample, set] = useState<number[]>([1, 2, 3]);
  const values = [2, 0, 4, 6];
  const mean = sample.length
    ? sample.reduce((a, i) => a + values[i], 0) / sample.length
    : 0;
  return (
    <Panel focus={sample}>
      <div className="gml-actions">
        {[1, 2, 3].map((i) => (
          <button
            key={i}
            aria-pressed={sample.includes(i)}
            onClick={() =>
              set(
                sample.includes(i)
                  ? sample.filter((j) => j !== i)
                  : [...sample, i],
              )
            }
          >
            {papers[i]} = {values[i]}
          </button>
        ))}
      </div>
      <output aria-live="polite">
        P encodes [2, {Number(mean.toFixed(3))}]
      </output>
      <p className="gml-caption">
        Toggle the sampled neighbors. An empty inbox contributes zero.
      </p>
    </Panel>
  );
}
function Readout() {
  const [g, setG] = useState(0),
    [r, setR] = useState(0),
    [f, setF] = useState(0);
  const graph = [ring, triangles][g];
  let x = graph.points.map((_, i) => {
    if (!f) return 1;
    const inbox = neighbors(graph, i);
    const triangleCount = inbox.reduce(
      (sum, j, index) =>
        sum +
        inbox.slice(index + 1).filter((k) => neighbors(graph, j).includes(k))
          .length,
      0,
    );
    return 1 + triangleCount;
  });
  for (let k = 0; k < r; k++)
    x = x.map((v, i) => v + neighbors(graph, i).reduce((s, j) => s + x[j], 0));
  return (
    <Panel graph={graph} labels={x}>
      <Buttons labels={["Ring", "Two triangles"]} selected={g} choose={setG} />
      <Buttons
        labels={["All ones", "Add triangle count"]}
        selected={f}
        choose={setF}
      />
      <Buttons
        labels={["Start", "1 round", "2 rounds"]}
        selected={r}
        choose={setR}
      />
      <output aria-live="polite">
        Graph sum = {x.reduce((a, b) => a + b, 0)}
      </output>
    </Panel>
  );
}
export const bench = {
  stream: EdgeStream,
  diffusion: Diffusion,
  normalize: Normalization,
  sample: Sample,
  readout: Readout,
};
