import type { ReactNode } from "react";
import type { SlideMeta } from "../../authoring";
import course from "../../../../data/course.json";
import "./lecture.css";

type Props = {
  slide: SlideMeta;
  number: number;
  section: string;
  cover?: boolean;
  children: ReactNode;
};

export function LecturePage({
  slide,
  number,
  section,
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
        <span>{String(number).padStart(2, "0")}</span>
      </footer>
    </article>
  );
}
