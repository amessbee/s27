"use client";
import content from "./content.json";
import { type SlideMeta, type SlideRendererProps } from "../../authoring";
import { LecturePage } from "../../shared/graph-ml/LecturePage";
import { GraphFigure } from "../../shared/graph-ml/GraphFigure";
import { fridayGraph, papers } from "../../shared/graph-ml/citationGraph";
import { Evidence, Ledger, Shelf, Trail, WordCount } from "./Labs";
import "./archive.css";

type ArchiveSlide = SlideMeta & {
  scene: string;
  lead: string;
  prompt?: string;
  answer?: string;
  quote?: string;
  code?: string;
  columns?: string[];
  rows?: string[][];
};
export const slides = content.slides as ArchiveSlide[];

function Activity({ s }: { s: ArchiveSlide }) {
  switch (s.scene) {
    case "ledger":
      return <Ledger />;
    case "trail":
      return <Trail />;
    case "csr":
      return <Shelf />;
    case "feature":
      return <WordCount />;
    case "evidence":
      return <Evidence />;
    case "connect":
      return <GraphFigure graph={fridayGraph} labels={papers} />;
  }
  if (s.code)
    return (
      <pre className="gml-python">
        <code>{s.code}</code>
      </pre>
    );
  if (s.quote) return <blockquote>{s.quote}</blockquote>;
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
          {s.rows?.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <div className="gml-rows archive-rows">
      {s.rows?.map(([name, value]) => (
        <div key={name}>
          <h3>{name}</h3>
          <p>{value}</p>
        </div>
      ))}
    </div>
  );
}
export function renderSlide({
  index,
  number = index + 1,
  revealStep,
}: SlideRendererProps) {
  const s = slides[index],
    cover = s.scene === "cover";
  const showAnswer = s.answer && (revealStep === undefined || revealStep > 0);
  return (
    <LecturePage
      slide={s}
      number={number}
      week={1}
      section="Lecture 02 / The citation archive"
      cover={cover}
    >
      {cover ? (
        <div className="gml-cover-grid archive-cover">
          <div>
            <p className="gml-welcome">{s.lead}</p>
            <p className="gml-lead">{s.prompt}</p>
          </div>
          <figure>
            <GraphFigure graph={fridayGraph} labels={papers} />
            <figcaption>
              Friday's collection / arrow points to cited paper
            </figcaption>
          </figure>
        </div>
      ) : (
        <>
          <p className="gml-lead">{s.lead}</p>
          <Activity key={s.scene} s={s} />
          {showAnswer ? (
            <p className="gml-answer">{s.answer}</p>
          ) : (
            s.prompt && <p className="gml-prompt">{s.prompt}</p>
          )}
        </>
      )}
    </LecturePage>
  );
}
