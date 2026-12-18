import type { GraphData } from "../../shared/graph-ml/GraphFigure";

export const ring: GraphData = {
  name: "Six-node ring",
  points: [
    [180, 30],
    [273, 65],
    [273, 136],
    [180, 171],
    [87, 136],
    [87, 65],
  ],
  edges: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
  ],
};
export const triangles: GraphData = {
  name: "Two separate triangles",
  points: [
    [86, 36],
    [151, 153],
    [22, 153],
    [271, 36],
    [337, 153],
    [206, 153],
  ],
  edges: [
    [0, 1],
    [1, 2],
    [2, 0],
    [3, 4],
    [4, 5],
    [5, 3],
  ],
};
