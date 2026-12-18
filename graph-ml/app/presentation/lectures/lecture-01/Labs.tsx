import { useState } from "react";
import {
  GraphFigure,
  nodeValues,
  reachedFrom,
} from "../../shared/graph-ml/GraphFigure";
import { ring, triangles } from "./graphs";
import { citationGraph, fridayGraph, papers } from "../../shared/graph-ml/citationGraph";

type Mode = "cover" | "routes" | "rounds" | "beacon";

export function PairLab({ mode }: { mode: Mode }) {
  const [round, setRound] = useState(0);
  const [picks, setPicks] = useState<(number | undefined)[]>([
    undefined,
    undefined,
  ]);
  const arithmetic = mode === "rounds" || mode === "beacon";
  function pick(side: number, node: number) {
    setPicks((previous) => previous.map((n, i) => (i === side ? node : n)));
    setRound(0);
  }
  return (
    <div className={"gml-pair-lab gml-" + mode}>
      <div className="gml-pair">
        {[ring, triangles].map((g, i) => {
          const seed = mode === "beacon" ? (picks[i] ?? 0) : picks[i];
          const values = nodeValues(
            g,
            round,
            mode === "beacon" ? seed : undefined,
          );
          const active =
            mode === "routes" && seed !== undefined
              ? reachedFrom(g, seed)
              : mode === "beacon"
                ? new Set(values.flatMap((v, j) => (v > 0 ? [j] : [])))
                : undefined;
          return (
            <figure key={g.name}>
              <GraphFigure
                graph={g}
                labels={arithmetic ? values : undefined}
                active={active}
                source={seed}
                onPick={
                  mode === "routes" || mode === "beacon"
                    ? (n) => pick(i, n)
                    : undefined
                }
              />
              <figcaption>
                <b>{i === 0 ? "A" : "B"}</b>
                <span aria-live="polite">
                  {mode === "routes" && active
                    ? active.size + " reachable"
                    : mode === "beacon"
                      ? active?.size + " reached"
                      : i === 0
                        ? "Ring"
                        : "Two triangles"}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      {arithmetic && (
        <div className="gml-actions">
          <span aria-live="polite" className="gml-readout">
            Round {round} / 3
          </span>
          <button
            disabled={round === 3}
            onClick={() => setRound((r) => Math.min(3, r + 1))}
          >
            Run one round
          </button>
          <button
            className="gml-quiet"
            onClick={() => {
              setRound(0);
              setPicks([undefined, undefined]);
            }}
          >
            Reset
          </button>
          {mode === "beacon" && <small>Select a dot to move its source.</small>}
        </div>
      )}
    </div>
  );
}

export function MatrixLab() {
  const [incidence, setIncidence] = useState(false);
  const headers = incidence
    ? ["P to C", "P to B", "C to B"]
    : papers.slice(0, 3);
  return (
    <div className="gml-split">
      <figure>
        <GraphFigure graph={citationGraph} labels={papers} />
        <figcaption>Arrows point to cited papers.</figcaption>
      </figure>
      <div>
        <div className="gml-actions">
          {["Adjacency", "Incidence"].map((name, i) => (
            <button
              key={name}
              aria-pressed={incidence === Boolean(i)}
              onClick={() => setIncidence(Boolean(i))}
            >
              {name}
            </button>
          ))}
        </div>
        <table
          className="gml-table gml-matrix"
          aria-label={
            incidence ? "Signed incidence matrix" : "Adjacency matrix"
          }
        >
          <thead>
            <tr>
              <th scope="col">Paper</th>
              {headers.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {papers.slice(0, 3).map((p, i) => (
              <tr key={p}>
                <th scope="row">{p}</th>
                {headers.map((h, j) => {
                  const [from, to] = citationGraph.edges[j];
                  const value = incidence
                    ? from === i
                      ? -1
                      : to === i
                        ? 1
                        : 0
                    : Number(
                        citationGraph.edges.some(
                          ([a, b]) => a === i && b === j,
                        ),
                      );
                  return (
                    <td key={h} data-nonzero={value !== 0}>
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="gml-caption">
          {incidence
            ? "One column per arrow. The source gets -1 and the destination gets +1."
            : "Row cites column. A 1 means the arrow exists."}
        </p>
      </div>
    </div>
  );
}

export function CutoffLab() {
  const [late, setLate] = useState(false);
  return (
    <div className="gml-split">
      <figure>
        <GraphFigure
          graph={late ? fridayGraph : citationGraph}
          labels={papers}
        />
        <figcaption>Topic of P stays hidden.</figcaption>
      </figure>
      <div>
        <div className="gml-actions">
          {["Monday", "Friday"].map((day, i) => (
            <button
              key={day}
              aria-pressed={late === Boolean(i)}
              onClick={() => setLate(Boolean(i))}
            >
              {day}
            </button>
          ))}
        </div>
        <div className="gml-evidence" aria-live="polite">
          <h3>{late ? "Q joins the collection" : "P has just appeared"}</h3>
          <p>
            {late
              ? "Q's citation is visible when cataloging on Friday. Using it for a Monday guess would leak future information."
              : "P's abstract and references are available, along with the older papers and their known topics. Q has yet to appear."}
          </p>
        </div>
      </div>
    </div>
  );
}
