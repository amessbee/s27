"use client";
import content from "./content.json";
import { type SlideMeta, type SlideRendererProps } from "../../authoring";
import { LecturePage } from "../../shared/graph-ml/LecturePage";
import { GraphFigure } from "../../shared/graph-ml/GraphFigure";
import { papers } from "../../shared/graph-ml/citationGraph";
import { archive, Walk, WindowLab, Training, Bias } from "./Labs";
import "./walk.css";

type WalkSlide = SlideMeta & {
  scene: string;
  lead: string;
  prompt?: string;
  answer?: string;
  code?: string;
  quote?: string;
  formula?: string;
  columns?: string[];
  rows?: string[][];
};
export const slides = content.slides as WalkSlide[];
const labs = {
  walk: Walk,
  window: WindowLab,
  train: Training,
  bias: Bias,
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
  if (s.formula) return <p className="gml-equation">{s.formula}</p>;
  return null;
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
      week={3}
      section="Lecture 05 / Learning from walks"
      cover={cover}
    >
      {cover ? (
        <div className="gml-cover-grid walk-cover">
          <div>
            <p className="gml-welcome">{s.lead}</p>
            <p className="gml-lead">{s.prompt}</p>
          </div>
          <figure>
            <GraphFigure graph={archive} labels={papers} />
            <figcaption>Friday's undirected citation graph</figcaption>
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
