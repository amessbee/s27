import type { GraphData } from "./GraphFigure";

export const papers = ["P", "C", "B", "Q"];
export const citationGraph: GraphData = {
  name: "P cites C and B. C cites B.",
  directed: true,
  points: [
    [97, 62],
    [160, 161],
    [277, 65],
  ],
  edges: [
    [0, 1],
    [0, 2],
    [1, 2],
  ],
};
export const fridayGraph: GraphData = {
  ...citationGraph,
  name: "Q cites P. P cites C and B. C cites B.",
  points: [
    [108, 82],
    [192, 161],
    [288, 65],
    [31, 31],
  ],
  edges: [...citationGraph.edges, [3, 0]],
};
