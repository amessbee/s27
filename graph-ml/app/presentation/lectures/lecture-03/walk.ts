import { neighbors, type GraphData } from "../../shared/graph-ml/GraphFigure";

export function uniform(graph: GraphData): number[] {
  return graph.points.map(() => 1 / graph.points.length);
}

export function step(graph: GraphData, mass: number[], alpha: number) {
  const next = uniform(graph).map((x) => (1 - alpha) * x);
  for (const [i, share] of mass.entries()) {
    const links = neighbors(graph, i);
    const destinations = links.length ? links : graph.points.map((_, j) => j);
    for (const j of destinations)
      next[j] += (alpha * share) / destinations.length;
  }
  return next;
}

export const tolerance = 1e-8;
export function advance(graph: GraphData, mass: number[], alpha: number) {
  const next = step(graph, mass, alpha);
  const change = next.reduce(
    (total, value, i) => total + Math.abs(value - mass[i]),
    0,
  );
  return { mass: next, change };
}

export function settle(
  graph: GraphData,
  alpha: number,
  start = uniform(graph),
) {
  let mass = start;
  for (let rounds = 1; rounds <= 500; rounds++) {
    const update = advance(graph, mass, alpha);
    if (update.change < tolerance) return { ...update, rounds };
    mass = update.mass;
  }
  throw Error("PageRank did not settle within the iteration limit");
}
