"use client";
import type { SlideMeta, SlideRendererProps } from "../../authoring";
import { LecturePage } from "./LecturePage";
import { GraphFigure } from "./GraphFigure";
import { papers } from "./citationGraph";
import { archive, bench, Cases, type Case } from "./WorkshopLabs";

export type WorkshopPage = SlideMeta & {
  scene: string;
  lead: string;
  prompt?: string;
  answer?: string;
  formula?: string;
  code?: string;
  headers?: string[];
  rows?: string[][];
  lab?: keyof typeof bench;
  options?: Case[];
  library?: boolean;
};
export function WorkshopSlide({
  slides,
  id,
  topic,
  index,
  number = index + 1,
  revealStep,
}: SlideRendererProps & { slides: WorkshopPage[]; id: string; topic: string }) {
  const s = slides[index],
    cover = index === 0,
    Lab = s.lab && bench[s.lab];
  return (
    <LecturePage
      number={number}
      slide={s}
      section={`Lecture ${id} / ${topic}`}
      week={Math.ceil(Number(id) / 2)}
      cover={cover}
    >
      {cover ? (
        <div className="gml-cover-grid gml-workshop-cover">
          <div>
            <p className="gml-welcome">{s.lead}</p>
            <p className="gml-lead">{s.prompt}</p>
          </div>
          <figure>
            <GraphFigure graph={archive} labels={papers} />
            <figcaption>Friday’s undirected archive</figcaption>
          </figure>
        </div>
      ) : (
        <>
          <p className="gml-lead">{s.lead}</p>
          {s.headers && (
            <table className="gml-table gml-course-table">
              <thead>
                <tr>
                  {s.headers.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.rows?.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {s.formula && <p className="gml-equation">{s.formula}</p>}
          {s.code && (
            <pre className="gml-python gml-workshop-code">
              <code>{s.code}</code>
            </pre>
          )}
          {Lab && <Lab />}
          {s.options && <Cases options={s.options} />}
          {s.answer && (revealStep === undefined || revealStep > 0) ? (
            <p className="gml-answer">{s.answer}</p>
          ) : (
            s.prompt && <p className="gml-prompt">{s.prompt}</p>
          )}
          {s.library && (
            <nav
              className="gml-library"
              aria-label="Upcoming practice notebooks"
            >
              {[
                "Attention",
                "Expressivity",
                "Midterm clinic",
                "Transfer",
                "Graph tokens",
              ].map((name, i) => (
                <a
                  key={name}
                  target="_blank"
                  rel="noreferrer"
                  href={`/practice/week-${String(i + 6).padStart(2, "0")}.html`}
                >
                  Week {i + 6} · {name}
                </a>
              ))}
            </nav>
          )}
        </>
      )}
    </LecturePage>
  );
}
