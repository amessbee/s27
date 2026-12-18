import { useId } from "react";

export type GraphData = {
  name: string;
  points: readonly (readonly [number, number])[];
  edges: readonly (readonly [number, number])[];
  directed?: boolean;
};

export function neighbors(graph: GraphData, index: number) {
  return graph.edges.flatMap(([from, to]) =>
    from === index ? [to] : !graph.directed && to === index ? [from] : [],
  );
}

export function reachedFrom(graph: GraphData, start: number) {
  const reached = new Set([start]);
  for (const node of reached) {
    for (const neighbor of neighbors(graph, node)) reached.add(neighbor);
  }
  return reached;
}

export function nodeValues(graph: GraphData, round: number, source?: number) {
  let values: number[] = graph.points.map((_, i) =>
    source === undefined || source === i ? 1 : 0,
  );
  for (let t = 0; t < round; t++) {
    values = values.map((value, i) =>
      neighbors(graph, i).reduce(
        (total, neighbor) => total + values[neighbor],
        value,
      ),
    );
  }
  return values;
}

type Props = {
  graph: GraphData;
  labels?: readonly (string | number)[];
  active?: ReadonlySet<number>;
  source?: number;
  onPick?: (index: number) => void;
};

export function GraphFigure({ graph, labels, active, source, onPick }: Props) {
  const marker = useId().replace(/[^a-zA-Z0-9-]/g, "");
  return (
    <svg
      className="gml-diagram"
      viewBox="0 0 360 200"
      role={onPick ? "group" : "img"}
      aria-label={graph.name}
    >
      <title>{graph.name}</title>
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
      </defs>
      {graph.edges.map(([a, b]) => {
        const [x, y] = graph.points[a],
          [u, v] = graph.points[b];
        const length = Math.hypot(u - x, v - y);
        const pad = graph.directed ? 23 : 0;
        return (
          <line
            key={a + "-" + b}
            x1={x}
            y1={y}
            x2={u - ((u - x) * pad) / length}
            y2={v - ((v - y) * pad) / length}
            stroke="currentColor"
            strokeWidth="2.4"
            markerEnd={graph.directed ? "url(#" + marker + ")" : undefined}
          />
        );
      })}
      {graph.points.map(([x, y], i) => {
        const label = labels?.[i];
        return (
          <g
            key={i}
            className="gml-node"
            data-on={active?.has(i)}
            transform={"translate(" + x + " " + y + ")"}
            role={onPick ? "button" : undefined}
            tabIndex={onPick ? 0 : undefined}
            aria-label={
              onPick
                ? graph.name +
                  ", node " +
                  (i + 1) +
                  (label !== undefined ? ", value " + label : "")
                : undefined
            }
            onPointerDown={onPick ? (event) => event.stopPropagation() : undefined}
            onClick={onPick ? () => onPick(i) : undefined}
            onKeyDown={
              onPick
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      onPick(i);
                    }
                  }
                : undefined
            }
          >
            {source === i && (
              <circle
                r="25"
                fill="none"
                stroke="var(--gml-orange)"
                strokeWidth="2.5"
              />
            )}
            <circle
              className="gml-dot"
              r={label === undefined ? 11 : 18}
              stroke="currentColor"
              strokeWidth="2.5"
            />
            {label !== undefined && (
              <text textAnchor="middle" dy=".35em">
                {label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
