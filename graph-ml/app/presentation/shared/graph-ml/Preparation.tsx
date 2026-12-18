import "./prep.css";
type Notes = { scene: string; title: string; timing: string; note: string };
export function Preparation({
  lecture,
  slides,
}: {
  lecture: string;
  slides: Notes[];
}) {
  return (
    <main className="gml-preparation">
      <header>
        <p>CS4308 / Lecture {lecture}</p>
        <h1>{slides[0].title}</h1>
        <p>
          Presenter notes for a 75-minute class. In the lecture player, press N
          to show the notes for the current slide.
        </p>
        <a href={`/lectures/${lecture}`}>Open lecture</a>
      </header>
      <details>
        <summary>Jump to a slide</summary>
        <ol>
          {slides.map((s) => (
            <li key={s.scene}>
              <a href={"#" + s.scene}>{s.title}</a>
            </li>
          ))}
        </ol>
      </details>
      {slides.map((s, i) => (
        <section id={s.scene} key={s.scene}>
          <small>
            Slide {i + 1} / {s.timing}
          </small>
          <h2>{s.title}</h2>
          {s.note.split("\n\n").map((para, j) => (
            <p key={j}>{para}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
