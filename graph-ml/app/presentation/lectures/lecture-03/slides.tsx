"use client";
import content from "./content.json";
import { type SlideMeta, type SlideRendererProps } from "../../authoring";
import { LecturePage } from "../../shared/graph-ml/LecturePage";
import { GraphFigure } from "../../shared/graph-ml/GraphFigure";
import { citationGraph, papers } from "../../shared/graph-ml/citationGraph";
import { Calendar, Damping, Iteration, Sink, Walker } from "./Labs";
import "./walk.css";

type WalkSlide = SlideMeta & {
  scene: string;
  lead: string;
  prompt?: string;
  answer?: string;
  code?: string;
  quote?: string;
  formula?: string;
  detail?: string;
  columns?: string[];
  rows?: string[][];
};
export const slides = content.slides as WalkSlide[];
const labs = {
  walker: Walker,
  sink: Sink,
  iterate: Iteration,
  damping: Damping,
  calendar: Calendar,
};
function Body({ s }: { s: WalkSlide }) {
  const Lab = labs[s.scene as keyof typeof labs];
  if (Lab) return <Lab />;
  if (s.columns)
    return (
      <table className="gml-table gml-course-table">
        <thead>
          <tr>
            {s.columns.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {s.rows?.map((r) => (
            <tr key={r[0]}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  if (s.code)
    return (
      <pre className="gml-python walk-code">
        <code>{s.code}</code>
      </pre>
    );
  if (s.quote) return <blockquote>{s.quote}</blockquote>;
  if (s.scene === "spectral")
    return (
      <div className="gml-split">
        <GraphFigure
          graph={{
            ...citationGraph,
            directed: false,
            name: "Undirected Monday triangle with B colored",
          }}
          labels={papers}
          active={new Set([2])}
        />
        <p className="gml-detail">{s.detail}</p>
      </div>
    );
  return (
    <>
      {s.detail && <p className="gml-detail">{s.detail}</p>}
      {s.formula && <p className="gml-equation">{s.formula}</p>}
    </>
  );
}
export function renderSlide({
  index,
  number = index + 1,
  revealStep,
}: SlideRendererProps) {
  const s = slides[index],
    cover = s.scene === "cover",
    shown = s.answer && (revealStep === undefined || revealStep > 0);
  return (
    <LecturePage
      slide={s}
      number={number}
      week={2}
      section="Lecture 03 / Random walks and PageRank"
      cover={cover}
    >
      {cover ? (
        <div className="gml-cover-grid walk-cover">
          <div>
            <p className="gml-welcome">{s.lead}</p>
            <p className="gml-lead">{s.prompt}</p>
          </div>
          <figure>
            <GraphFigure graph={citationGraph} labels={papers} source={0} />
            <figcaption>Monday's archive / start at P</figcaption>
          </figure>
        </div>
      ) : (
        <>
          <p className="gml-lead">{s.lead}</p>
          <Body key={s.scene} s={s} />
          {shown ? (
            <p className="gml-answer">{s.answer}</p>
          ) : (
            s.prompt && <p className="gml-prompt">{s.prompt}</p>
          )}
        </>
      )}
    </LecturePage>
  );
}
