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
import { advance, settle, tolerance, uniform } from "./walk";

function Choices({
  labels,
  value,
  onSelect,
}: {
  labels: string[];
  value: number;
  onSelect: (v: number) => void;
}) {
  return (
    <div className="gml-actions">
      {labels.map((text, i) => (
        <button
          key={text}
          aria-pressed={value === i}
          onClick={() => onSelect(i)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Plot({ mass, caption }: { mass: number[]; caption: string }) {
  return (
    <figure className="walk-plot" aria-label={caption}>
      <figcaption>{caption}</figcaption>
      {mass.map((value, i) => (
        <div className="walk-bar" key={papers[i]}>
          <span>{papers[i]}</span>
          <span className="walk-track">
            <i style={{ width: 100 * value + "%" }} />
          </span>
          <output>{value.toFixed(3)}</output>
        </div>
      ))}
    </figure>
  );
}

export function Walker() {
  const [history, setHistory] = useState([0]);
  const current = history[history.length - 1],
    options = neighbors(citationGraph, current);
  function draw() {
    if (options.length)
      setHistory([
        ...history,
        options[Math.floor(Math.random() * options.length)],
      ]);
  }
  return (
    <div className="gml-split">
      <GraphFigure
        graph={citationGraph}
        labels={papers}
        source={current}
        active={new Set([current])}
      />
      <div>
        <div className="gml-evidence" aria-live="polite">
          <h3>Open at paper {papers[current]}</h3>
          <p>Your trail: {history.map((i) => papers[i]).join(" / ")}</p>
          <p>
            {options.length
              ? "Available references: " +
                options.map((i) => papers[i]).join(", ")
              : "B has an empty bibliography."}
          </p>
        </div>
        <div className="gml-actions walk-controls">
          <button onClick={draw} disabled={!options.length}>
            Follow a reference
          </button>
          <button className="gml-quiet" onClick={() => setHistory([0])}>
            Restart at P
          </button>
        </div>
      </div>
    </div>
  );
}

export function Sink() {
  const [rule, setRule] = useState(0);
  return (
    <div className="gml-split">
      <GraphFigure graph={citationGraph} labels={papers} source={2} />
      <div>
        <Choices
          labels={["Stay at B", "Choose uniformly"]}
          value={rule}
          onSelect={setRule}
        />
        <Plot
          mass={rule ? uniform(citationGraph) : [0, 0, 1]}
          caption="Next position, starting from B"
        />
      </div>
    </div>
  );
}

export function Iteration() {
  const initial = () => ({
    mass: uniform(citationGraph),
    rounds: 0,
    change: Infinity,
  });
  const [state, set] = useState(initial);
  const done = state.change < tolerance;
  function move(toLimit: boolean) {
    set((old) => {
      if (old.change < tolerance) return old;
      const result = toLimit
        ? settle(citationGraph, 0.8, old.mass)
        : { ...advance(citationGraph, old.mass, 0.8), rounds: 1 };
      return { ...result, rounds: old.rounds + result.rounds };
    });
  }
  return (
    <div className="gml-split">
      <div>
        <Plot mass={state.mass} caption="Monday visit shares" />
        <p className="gml-caption" aria-live="polite">
          Round {state.rounds}
          {done ? " / settled" : ""}
        </p>
      </div>
      <div className="walk-stack">
        <p className="gml-detail">
          Stop when the sum of absolute changes falls below 0.00000001.
        </p>
        <div className="gml-actions">
          <button disabled={done} onClick={() => move(false)}>
            Run one round
          </button>
          <button disabled={done} onClick={() => move(true)}>
            Settle
          </button>
          <button className="gml-quiet" onClick={() => set(initial())}>
            Reset
          </button>
        </div>
        <p className="gml-caption">
          {state.rounds
            ? "Last change: " + state.change.toExponential(2)
            : "Starting mass: one third per paper."}
        </p>
      </div>
    </div>
  );
}

function RankView({ graph, alpha }: { graph: GraphData; alpha: number }) {
  return (
    <Plot mass={settle(graph, alpha).mass} caption="Stationary visit shares" />
  );
}
export function Damping() {
  const [i, setI] = useState(2),
    values = [0, 0.5, 0.8];
  return (
    <div className="gml-split">
      <div className="walk-stack">
        <h3>Follow probability</h3>
        <Choices labels={["0%", "50%", "80%"]} value={i} onSelect={setI} />
        <p className="gml-detail">
          {Math.round((1 - values[i]) * 100)}% of steps browse uniformly.
        </p>
      </div>
      <RankView graph={citationGraph} alpha={values[i]} />
    </div>
  );
}
export function Calendar() {
  const [day, setDay] = useState(0),
    graph = day ? fridayGraph : citationGraph;
  return (
    <div className="gml-split">
      <figure>
        <GraphFigure graph={graph} labels={papers} />
        <figcaption>Follow probability 0.8</figcaption>
      </figure>
      <div>
        <Choices labels={["Monday", "Friday"]} value={day} onSelect={setDay} />
        <RankView graph={graph} alpha={0.8} />
      </div>
    </div>
  );
}
