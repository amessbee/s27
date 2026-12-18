import type { ReactNode } from "react";
import type { SlideMeta } from "../../authoring";
import course from "../../../../data/course.json";
import "./lecture.css";

type Props = {
  slide: SlideMeta;
  number: number;
  section: string;
  week: number;
  cover?: boolean;
  children: ReactNode;
};

export function LecturePage({
  slide,
  number,
  section,
  week,
  cover,
  children,
}: Props) {
  return (
    <article className={"slide gml-page" + (cover ? " gml-front" : "")}>
      <header className="gml-folio">
        <span>
          {course.code} / {course.title}
        </span>
        <span>{section}</span>
      </header>
      <div className="gml-page-body">
        <h1>{slide.title}</h1>
        {children}
      </div>
      <footer className="gml-footer">
        <span>
          {cover
            ? course.instructor + " / " + course.institution
            : course.term + " / " + course.code}
        </span>
        {cover && (
          <nav className="gml-practice-links" aria-label="Practice notebooks">
            <a
              href={`/practice/week-${String(week).padStart(2, "0")}.html`}
              target="_blank"
              rel="noreferrer"
            >
              Week {week} notebook
            </a>
            <a href="/practice/index.html" target="_blank" rel="noreferrer">
              All 10 notebooks
            </a>
          </nav>
        )}
        <span>{String(number).padStart(2, "0")}</span>
      </footer>
    </article>
  );
}
