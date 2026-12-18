"use client";
import content from "./content.json";
import { type SlideMeta, type SlideRendererProps } from "../../authoring";
import { LecturePage } from "../../shared/graph-ml/LecturePage";
import { GraphFigure } from "../../shared/graph-ml/GraphFigure";
import { citationGraph, papers } from "../../shared/graph-ml/citationGraph";
import { CutoffLab, MatrixLab, PairLab } from "./Labs";

type PageContent = SlideMeta & {
  scene: string;
  lead?: string;
  prompt?: string;
  answer?: string;
  formula?: string;
  detail?: string;
  quote?: string;
  rows?: string[][];
  columns?: string[];
  code?: string;
};
export const slides = content.slides as PageContent[];

function Scorecard() {
  const records = [
    ["H1", "Transport", "Transport", "Transport"],
    ["H2", "Networks", "Transport", "Networks"],
    ["H3", "Networks", "Networks", "Networks"],
    ["H4", "Transport", "Networks", "Networks"],
  ];
  return (
    <table className="gml-table gml-score">
      <thead>
        <tr>
          {["Paper", "True topic", "Text only", "Text + citations"].map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {records.map(([id, ...cells]) => (
          <tr key={id}>
            <th scope="row">{id}</th>
            {cells.map((c, i) => (
              <td key={i}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SlideBody({ s, show }: { s: PageContent; show: boolean }) {
  const prompt = s.prompt && <p className="gml-prompt">{s.prompt}</p>;
  const lead = s.lead && <p className="gml-lead">{s.lead}</p>;
  const answer = show && s.answer && <p className="gml-answer">{s.answer}</p>;
  switch (s.scene) {
    case "cover":
      return (
        <div className="gml-cover-grid">
          <div>
            <p className="gml-welcome">Welcome to Graph Machine Learning.</p>
            {lead}
            <p className="gml-small">
              A sketch or a quiet guess is a good place to start.
            </p>
          </div>
          <PairLab mode="cover" />
        </div>
      );
    case "routes":
    case "rounds":
    case "beacon":
      return (
        <>
          {lead}
          <PairLab mode={s.scene} />
          {prompt}
        </>
      );
    case "inbox":
      return (
        <>
          {lead}
          <div className="gml-inbox">
            <span>
              First slip <strong>{show ? "1" : "?"}</strong>
            </span>
            <span>
              Second slip <strong>{show ? "1" : "?"}</strong>
            </span>
          </div>
          {show ? answer : prompt}
        </>
      );
    case "rule":
      return (
        <>
          {lead}
          <p className="gml-equation">{s.formula}</p>
          <p className="gml-detail">{s.detail}</p>
          {show ? answer : prompt}
        </>
      );
    case "abstract":
      return (
        <>
          {lead}
          <blockquote>{s.quote}</blockquote>
          {show ? (
            <div className="gml-references">
              P's references
              <br />
              <strong>
                B. Bus arrivals at shared stops
                <br />
                C. Missed transfers after a delay
              </strong>
            </div>
          ) : null}
          {show ? answer : prompt}
        </>
      );
    case "citations":
      return (
        <>
          {lead}
          <div className="gml-split">
            <GraphFigure graph={citationGraph} labels={papers} />
            <dl className="gml-terms">
              <dt>Feature</dt>
              <dd>Words in P's abstract.</dd>
              <dt>Target label</dt>
              <dd>P's editorial topic.</dd>
              <dt>Out-degree</dt>
              <dd>P cites two papers.</dd>
            </dl>
          </div>
          {show ? answer : prompt}
        </>
      );
    case "matrix":
      return (
        <>
          {lead}
          <MatrixLab />
        </>
      );
    case "targets":
      return (
        <>
          <p className="gml-lead">
            For each question, point to the thing that gets a label or score.
          </p>
          <div className="gml-rows">
            {s.rows?.map(([q, target, detail]) => (
              <div key={q}>
                <h3>{q}</h3>
                {show ? (
                  <p>
                    <b>{target}.</b> {detail}
                  </p>
                ) : (
                  <span className="gml-blank">Your guess</span>
                )}
              </div>
            ))}
          </div>
        </>
      );
    case "clock":
      return (
        <>
          {lead}
          <CutoffLab />
          {prompt}
        </>
      );
    case "score":
      return (
        <>
          {lead}
          <Scorecard />
          {show ? (
            answer
          ) : (
            <p className="gml-prompt">
              Count correct predictions in each column. These are fictional test
              papers.
            </p>
          )}
        </>
      );
    case "readout":
    case "grades":
    case "portfolio":
    case "project":
      return (
        <>
          {lead}
          <table className="gml-table gml-course-table">
            <thead>
              <tr>
                {s.columns?.map((column) => (
                  <th scope="col" key={column}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.rows?.map(([label, ...cells]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {cells.map((cell, i) => (
                    <td key={i}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {show && s.answer ? answer : prompt}
        </>
      );
    case "python":
      return (
        <>
          {lead}
          <pre className="gml-python">
            <code>{s.code}</code>
          </pre>
          {show ? answer : prompt}
        </>
      );
    case "week":
    case "prep":
    case "studio":
    case "exit":
      return (
        <>
          {lead}
          <div className={"gml-rows gml-rows-" + s.scene}>
            {s.rows?.map(([label, detail]) => (
              <div key={label}>
                <h3>{label}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
          {prompt}
        </>
      );
    case "research":
      return (
        <>
          {lead}
          <blockquote>{s.quote}</blockquote>
          <p className="gml-detail">{s.detail}</p>
          {prompt}
        </>
      );
    default:
      throw Error("Unknown graph lecture scene: " + s.scene);
  }
}
export function renderSlide({
  index,
  number = index + 1,
  revealStep,
}: SlideRendererProps) {
  const slide = slides[index];
  return (
    <LecturePage
      slide={slide}
      number={number}
      week={1}
      section="Lecture 01 / Graphs as data"
      cover={slide.scene === "cover"}
    >
      <SlideBody
        key={slide.scene}
        s={slide}
        show={revealStep === undefined || revealStep > 0}
      />
    </LecturePage>
  );
}
