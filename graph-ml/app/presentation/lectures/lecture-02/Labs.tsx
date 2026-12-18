import { useState } from "react";
import {
  GraphFigure,
  neighbors,
  type GraphData,
} from "../../shared/graph-ml/GraphFigure";
import {
  citationGraph,
  fridayGraph,
  papers,
} from "../../shared/graph-ml/citationGraph";

function Choices({
  options,
  value,
  select,
}: {
  options: string[];
  value: number;
  select: (v: number) => void;
}) {
  return (
    <div className="gml-actions">
      {options.map((option, i) => (
        <button
          key={option}
          aria-pressed={value === i}
          onClick={() => select(i)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Picture({
  graph,
  source,
  active,
  onPick,
}: {
  graph: GraphData;
  source?: number;
  active?: number[];
  onPick?: (v: number) => void;
}) {
  return (
    <GraphFigure
      graph={graph}
      labels={papers}
      source={source}
      active={new Set(active)}
      onPick={onPick}
    />
  );
}

export function Ledger() {
  const [day, setDay] = useState(0);
  const graph = day ? fridayGraph : citationGraph;
  return (
    <div className="gml-split">
      <Picture graph={graph} />
      <div>
        <Choices options={["Monday", "Friday"]} value={day} select={setDay} />
        <div className="gml-evidence" aria-live="polite">
          <h3>
            {graph.points.length} papers, {graph.edges.length} citations
          </h3>
          <p>
            P cites {neighbors(graph, 0).length} papers.{" "}
            {day ? "One paper cites P." : "No papers cite P yet."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Trail() {
  const [start, setStart] = useState(3);
  const [extra, setExtra] = useState(0);
  const first = neighbors(fridayGraph, start);
  const ends = extra
    ? [...new Set(first.flatMap((i) => neighbors(fridayGraph, i)))]
    : first;
  return (
    <div className="gml-split">
      <figure>
        <Picture
          graph={fridayGraph}
          source={start}
          active={ends}
          onPick={setStart}
        />
        <figcaption>
          The ring marks the start. Filled dots mark endpoints.
        </figcaption>
      </figure>
      <div>
        <Choices
          options={["One step", "Two steps"]}
          value={extra}
          select={setExtra}
        />
        <div className="gml-evidence" aria-live="polite">
          <h3>Start at {papers[start]}</h3>
          <p>
            {ends.length
              ? "Endpoints: " + ends.map((i) => papers[i]).join(", ")
              : "No endpoints at this distance."}
          </p>
        </div>
      </div>
    </div>
  );
}

const rowLists = fridayGraph.points.map((_, i) => neighbors(fridayGraph, i));
const offsets = [0];
for (const row of rowLists)
  offsets.push(offsets[offsets.length - 1] + row.length);
const packed = rowLists.flat();

export function Shelf() {
  const [i, setRow] = useState(0);
  const start = offsets[i],
    stop = offsets[i + 1];
  const dest = packed.slice(start, stop);
  return (
    <div className="gml-split">
      <div className="archive-arrays">
        <p>Row offsets</p>
        <code>[{offsets.join(", ")}]</code>
        <p>Destination indices</p>
        <code>[{packed.join(", ")}]</code>
      </div>
      <div>
        <Choices options={papers} value={i} select={setRow} />
        <div className="gml-evidence" aria-live="polite">
          <h3>
            Row {i} / paper {papers[i]}
          </h3>
          <p>
            indices[{start}:{stop}] = [{dest.join(", ")}]
          </p>
          <p>
            {dest.length
              ? "References: " + dest.map((j) => papers[j]).join(", ")
              : "Empty reference list."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function WordCount() {
  const [day, setDay] = useState(1),
    [incoming, setIncoming] = useState(0);
  const graph = day ? fridayGraph : citationGraph;
  const candidates = incoming
    ? graph.edges.filter(([, to]) => to === 0).map(([from]) => from)
    : neighbors(graph, 0);
  const contributors = candidates.filter(
    (i) => papers[i] === "B" || papers[i] === "Q",
  );
  return (
    <div className="gml-split">
      <figure>
        <Picture graph={graph} source={0} active={contributors} />
        <figcaption>The filled paper supplies the word count.</figcaption>
      </figure>
      <div className="archive-feature">
        <Choices options={["Monday", "Friday"]} value={day} select={setDay} />
        <Choices
          options={["References of P", "Papers citing P"]}
          value={incoming}
          select={setIncoming}
        />
        <div className="gml-evidence" aria-live="polite">
          <h3>
            {incoming ? "Aᵀx" : "Ax"} at P = {contributors.length}
          </h3>
          <p>
            {candidates.length
              ? "Check " + candidates.map((i) => papers[i]).join(" and ") + "."
              : "No incoming papers at this cutoff."}
          </p>
        </div>
      </div>
    </div>
  );
}

type Clue = { item: string; choice: number; why: string };
const clues: Clue[] = [
  {
    item: "P's references to C and B",
    choice: 0,
    why: "Both references are in P's Monday bibliography.",
  },
  {
    item: "P's incoming count computed on Friday",
    choice: 1,
    why: "The stored count includes Q. Rebuild Monday's count from Monday's edges.",
  },
  {
    item: "P's gold topic from the answer key",
    choice: 2,
    why: "That is the prediction target. Reserve it for scoring.",
  },
  {
    item: "B's topic, entered before Monday",
    choice: 0,
    why: "B is older and its label was already recorded. P's topic stays hidden.",
  },
  {
    item: "Q's abstract, published on Friday",
    choice: 1,
    why: "Friday's collection includes Q. The paper had yet to appear on Monday.",
  },
  {
    item: "Q's topic, first entered on Saturday",
    choice: 2,
    why: "The label arrives after both cutoffs, even though the paper appears on Friday.",
  },
];
const verdicts = ["Both dates", "Friday only", "Neither date"];
export function Evidence() {
  const [index, setIndex] = useState(0),
    [vote, setVote] = useState(-1);
  const clue = clues[index];
  const advance = () => {
    setIndex((index + 1) % clues.length);
    setVote(-1);
  };
  return (
    <div className="archive-clue">
      <p className="gml-caption">
        Clue {index + 1} of {clues.length}
      </p>
      <h3>{clue.item}</h3>
      <Choices options={verdicts} value={vote} select={setVote} />
      {vote >= 0 && (
        <div aria-live="polite">
          <p className="gml-detail">
            <b>
              {vote === clue.choice ? "Agreed. " : "Check the record. "}
              {verdicts[clue.choice]}.
            </b>{" "}
            {clue.why}
          </p>
          <div className="gml-actions">
            <button onClick={advance}>
              {index === clues.length - 1 ? "Start again" : "Next clue"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
