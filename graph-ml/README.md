# CS4308 Graph Machine Learning

This is a course for Presenter 1.0.3. Twenty decks cover weeks 1-10. The 75-minute teaching sessions follow one citation archive from graph representations and PageRank to graph attention, evaluation, transfer and graph transformers. Lecture 15 opens with an individual midterm holding screen. Its remaining slides and timings are for a separate practice session. Students can do every activity from their seats, with paper or a partner. The presenter operates the on-screen experiments.

## Teach

With Node 22.13 or newer, run `npm ci` once and `npm run dev` to start. Open the course index or any lecture from `/lectures/01` through `/lectures/20` at the address the server prints. Advance to reveal answers. On experiment slides, use the labeled controls, then advance to continue. Press N to toggle the current speaker notes. Append `/prep` to a lecture address for the full rehearsal guide with timing, worked answers and likely student questions. Both views read the same slide notes.

## Weekly practice

Open `/practice/index.html` for all ten weeks. Each lecture cover links to its weekly notebook and the full library. Each notebook has four activities planned for a total of 3 hours 30 minutes. The HTML reader includes task navigation, code and saved starter outputs. Download the matching `.ipynb` to edit and run the experiments in JupyterLab with Python 3 and NumPy. The fixtures are included in the notebooks.

Edit the canonical files in `public/practice/week-*.ipynb`. Run their starter cells, save their outputs, and run `python scripts/render-practice.py` with nbformat and nbconvert installed to refresh the browser editions and library index.

## Extend

- Edit slide titles, prompts, notes and timing in `app/presentation/lectures/lecture-01/content.json`. The order in this file is the teaching order. Each custom slide has a stable scene name.
- Edit the ring and triangles in Lecture 01's `graphs.ts`. The lectures use the citation snapshots in `app/presentation/shared/graph-ml/citationGraph.ts`.
- The course frame, colors, type sizes and graph renderer live in `app/presentation/shared/graph-ml/`. The classroom experiments in `Labs.tsx` belong to Lecture 01. Lectures 06-20 share the layouts in `WorkshopSlide.tsx`. Their interactive experiments live in `WorkshopLabs.tsx` and `ArchiveLabs.tsx`. An optional `practice` entry on a slide links to a named task in its weekly notebook.
- Run `npm run lecture:new -- 21 "Generative graph learning"` to scaffold another lecture. Use the default Presenter layouts, or import the shared LecturePage and GraphFigure components into its slides.tsx.
- Run `npm run sync:lectures` after changing the sequence, then `npm run lecture:check -- 01`. Keep the course and lecture identifiers stable for saved annotations.
