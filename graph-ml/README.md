# CS4308 Graph Machine Learning

This is a course for Presenter 1.0.1. The first three 75-minute lectures are *What can a node know?*, *Which citations count?*, and *Where do the readers land?*. Students can do every activity from their seats, with paper or a partner. The presenter operates the on-screen experiments.

## Teach

With Node 22.13 or newer, run `npm ci` once and `npm run dev` to start. Open `/lectures/01`, `/lectures/02` or `/lectures/03` at the address the server prints. Advance to reveal answers. On experiment slides, use the labeled controls, then advance to continue. Press N to toggle the current speaker notes. Append `/prep` to a lecture address for the full rehearsal guide with timing, worked answers and likely student questions. Both views read the same slide notes.

## Extend

- Edit slide titles, prompts, notes and timing in `app/presentation/lectures/lecture-01/content.json`. The order in this file is the teaching order. Each custom slide has a stable scene name.
- Edit the ring and triangles in Lecture 01's `graphs.ts`. The lectures use the citation snapshots in `app/presentation/shared/graph-ml/citationGraph.ts`.
- The course frame, colors, type sizes and graph renderer live in `app/presentation/shared/graph-ml/`. The classroom experiments in `Labs.tsx` belong to Lecture 01.
- Run `npm run lecture:new -- 04 "Graph descriptors"` to scaffold another lecture. Use the default Presenter layouts, or import the shared LecturePage and GraphFigure components into its slides.tsx.
- Run `npm run sync:lectures` after changing the sequence, then `npm run lecture:check -- 01`. Keep the course and lecture identifiers stable for saved annotations.
