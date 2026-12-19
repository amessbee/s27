"use client";
import { useState } from "react";
import { archive, Buttons, Panel } from "./WorkshopLabs";
import { citationGraph, fridayGraph, papers } from "./citationGraph";
import { neighbors, reachedFrom } from "./GraphFigure";

function softmax(scores: number[], temperature = 1) {
  const peak = Math.max(...scores);
  const exp = scores.map((s) => Math.exp((s - peak) / temperature));
  const z = exp.reduce((a, b) => a + b, 0);
  return exp.map((v) => v / z);
}
const scores = [0, Math.log(2), 0];
const round = (v: number) => Number(v.toFixed(3));
function Attention({ deletion = false }: { deletion?: boolean }) {
  const [setting, set] = useState(deletion ? 0 : 1);
  const values = deletion ? [0, 2, 4] : [2, 0, 4];
  const keep = [0, 1, 2].filter((i) => !deletion || i + 1 !== setting);
  const weights = softmax(
    keep.map((i) => scores[i]),
    deletion ? 1 : [0.5, 1, 2][setting],
  );
  const pooled = weights.reduce((sum, w, j) => sum + w * values[keep[j]], 0);
  return (
    <Panel focus={keep.map((i) => i + 1)}>
      <Buttons
        labels={
          deletion
            ? ["Full inbox", "Drop C", "Drop B", "Drop Q"]
            : ["T = 0.5", "T = 1", "T = 2"]
        }
        selected={setting}
        choose={set}
      />
      <p className="gml-caption">
        {keep
          .map((i, j) => papers[i + 1] + " " + round(weights[j]))
          .join(" · ")}
      </p>
      <output aria-live="polite">P receives {round(pooled)}</output>
      <p className="gml-caption">
        Values at C, B, Q are {values.join(", ")}. P excludes its own message.
      </p>
    </Panel>
  );
}
function DeleteReference() {
  return <Attention deletion />;
}
function Snapshot() {
  const [day, set] = useState(0);
  const graph = day === 0 ? citationGraph : fridayGraph;
  const incoming = graph.edges.filter(([, to]) => to === 0).length;
  return (
    <Panel graph={graph} focus={[0]}>
      <Buttons labels={["Monday", "Friday"]} selected={day} choose={set} />
      <output aria-live="polite">Citations received by P = {incoming}</output>
      <p className="gml-caption">
        An arrow goes from a paper to a reference. Prediction time is Monday
        afternoon.
      </p>
    </Panel>
  );
}
function PairedAudit() {
  const [i, set] = useState(0);
  // Columns are truth, text-only prediction and graph prediction.
  const examples = [
    [1, 1, 1],
    [0, 1, 0],
    [1, 1, 0],
    [0, 1, 0],
  ];
  const ids = [[0, 1, 2, 3], [0, 1, 2], [3]][i];
  const hits = (col: number) =>
    ids.filter((j) => examples[j][col] === examples[j][0]).length;
  return (
    <Panel focus={ids}>
      <Buttons
        labels={["All four", "P, C, B", "Q only"]}
        selected={i}
        choose={set}
      />
      <output aria-live="polite">
        Text {hits(1)}/{ids.length} · graph {hits(2)}/{ids.length}
      </output>
      <p className="gml-caption">
        Same paper IDs for both methods. Which errors trade places?
      </p>
    </Panel>
  );
}
function Backbone() {
  const [i, set] = useState(0);
  const graph = {
    ...archive,
    name: ["Full Friday graph", "Remove P-B", "Remove Q-P"][i],
    edges: archive.edges.filter((_, j) => j !== [-1, 1, 3][i]),
  };
  const fromQ = reachedFrom(graph, 3);
  const triangle =
    neighbors(graph, 0).includes(2) &&
    neighbors(graph, 1).includes(2) &&
    neighbors(graph, 0).includes(1);
  return (
    <Panel graph={graph} focus={[...fromQ]}>
      <Buttons
        labels={["Keep all", "Remove P-B", "Remove Q-P"]}
        selected={i}
        choose={set}
      />
      <output aria-live="polite">
        {fromQ.size} reachable from Q ·{" "}
        {triangle ? "1 triangle" : "0 triangles"}
      </output>
      <p className="gml-caption">
        Reachability includes Q itself. All surviving links cost one stored
        edge.
      </p>
    </Panel>
  );
}
function MatchViews() {
  const [view, set] = useState(0),
    [temp, setTemp] = useState(0);
  const logits = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [1, 1, 1, 1],
  ][view];
  const p = softmax(logits, [1, 0.2][temp])[0];
  return (
    <Panel focus={[0]}>
      <Buttons
        labels={["Aligned", "Swapped", "Collapsed"]}
        selected={view}
        choose={set}
      />
      <Buttons labels={["T = 1", "T = 0.2"]} selected={temp} choose={setTemp} />
      <output aria-live="polite">
        P match {round(p)} · loss {round(-Math.log(p))}
      </output>
      <p className="gml-caption">
        Cosine scores for P against P, C, B, Q are {logits.join(", ")}. The
        positive stays P.
      </p>
    </Panel>
  );
}
function Distances() {
  const [mode, set] = useState(0);
  const d = [1, 0, 1, 2]; // From C on the undirected Friday archive, in P,C,B,Q order.
  const allowed = [0, 1, 2, 3].filter((i) => mode !== 0 || d[i] <= 1);
  const weights = softmax(allowed.map((i) => (mode === 2 ? -d[i] : 0)));
  const fromQ = weights[allowed.indexOf(3)] ?? 0;
  return (
    <Panel focus={allowed}>
      <Buttons
        labels={["Local + self", "Global", "Distance bias"]}
        selected={mode}
        choose={set}
      />
      <output aria-live="polite">C receives {round(fromQ)} from Q</output>
      <p className="gml-caption">
        Only Q has value 1. Content logits are zero. Colored tokens can send to
        C.
      </p>
    </Panel>
  );
}
function Tokenize() {
  const [model, set] = useState(0);
  const labels = papers.map((name, i) => {
    const ns = neighbors(archive, i);
    const triangles = ns.reduce(
      (acc, j, k) =>
        acc +
        ns.slice(k + 1).filter((l) => neighbors(archive, j).includes(l)).length,
      0,
    );
    return [name, ns.length, triangles][model];
  });
  return (
    <Panel labels={labels}>
      <Buttons
        labels={["Paper IDs", "Degree", "Triangles"]}
        selected={model}
        choose={set}
      />
      <output aria-live="polite">{labels.join(" · ")}</output>
      <p className="gml-caption">
        Rows in P, C, B, Q order. Which ties should survive renaming the papers?
      </p>
    </Panel>
  );
}
export const archiveLabs = {
  attention: Attention,
  deletion: DeleteReference,
  snapshot: Snapshot,
  audit: PairedAudit,
  backbone: Backbone,
  match: MatchViews,
  distance: Distances,
  tokens: Tokenize,
};
