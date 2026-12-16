"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface GraphNode {
  id: string;
  label: string;
  group: string;
  note: string;
}

export interface GraphGroup {
  id: string;
  label: string;
}

interface NodeGraphProps {
  groups: GraphGroup[];
  nodes: GraphNode[];
  edges: Array<[string, string]>;
  initial: string;
  labels: { graph: string; connects: string; all?: string; filter?: string; hint?: string };
  filterable?: boolean;
  monoLabels?: boolean;
  /** "split": graph and details side by side on large screens. "stacked": details below. */
  layout?: "split" | "stacked";
  className?: string;
}

interface EdgePath {
  key: string;
  d: string;
  from: string;
  to: string;
}

/**
 * Interactive dependency graph: nodes in labelled columns, connections drawn as
 * curves between them. Hover or focus a node to trace its connections; select
 * one to read what it does. Used for the tech stack and the case-study architecture.
 */
export function NodeGraph({
  groups,
  nodes,
  edges,
  initial,
  labels,
  filterable = false,
  monoLabels = false,
  layout = "split",
  className,
}: NodeGraphProps) {
  const split = layout === "split";
  const uid = useId();
  const area = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [selected, setSelected] = useState(initial);
  const [hovered, setHovered] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [paths, setPaths] = useState<EdgePath[]>([]);
  const active = hovered ?? selected;

  const neighbors = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const node of nodes) map.set(node.id, new Set());
    for (const [a, b] of edges) {
      map.get(a)?.add(b);
      map.get(b)?.add(a);
    }
    return map;
  }, [nodes, edges]);

  const measure = useCallback(() => {
    const container = area.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    const next: EdgePath[] = [];
    for (const [a, b] of edges) {
      const first = buttons.current.get(a)?.getBoundingClientRect();
      const second = buttons.current.get(b)?.getBoundingClientRect();
      if (!first || !second || first.width === 0 || second.width === 0) continue;
      const overlapX = first.left < second.right && second.left < first.right;
      let d: string;
      if (!overlapX) {
        const [left, right] = first.left < second.left ? [first, second] : [second, first];
        const x1 = left.right - box.left;
        const y1 = left.top + left.height / 2 - box.top;
        const x2 = right.left - box.left;
        const y2 = right.top + right.height / 2 - box.top;
        const dx = Math.max(32, (x2 - x1) * 0.5);
        d = `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
      } else {
        const [upper, lower] = first.top < second.top ? [first, second] : [second, first];
        const x1 = upper.right - box.left;
        const y1 = upper.top + upper.height / 2 - box.top;
        const x2 = lower.right - box.left;
        const y2 = lower.top + lower.height / 2 - box.top;
        const bulge = Math.max(x1, x2) + 22 + Math.abs(y2 - y1) * 0.16;
        d = `M${x1} ${y1}C${bulge} ${y1} ${bulge} ${y2} ${x2} ${y2}`;
      }
      next.push({ key: `${a}-${b}`, d, from: a, to: b });
    }
    setPaths(next);
  }, [edges]);

  // Measure only once the graph approaches the viewport (keeps layout work out of page load).
  useEffect(() => {
    const element = area.current;
    if (!element) return;
    let resize: ResizeObserver | null = null;
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        visibility.disconnect();
        measure();
        resize = new ResizeObserver(() => measure());
        resize.observe(element);
        document.fonts?.ready.then(measure).catch(() => undefined);
      },
      { rootMargin: "400px 0px" },
    );
    visibility.observe(element);
    return () => {
      visibility.disconnect();
      resize?.disconnect();
    };
  }, [measure]);

  const activeNode = nodes.find((node) => node.id === active) ?? nodes[0];
  const selectedNode = nodes.find((node) => node.id === selected) ?? nodes[0];
  const activeNeighbors = neighbors.get(active) ?? new Set<string>();
  const groupLabel = (id: string) => groups.find((group) => group.id === id)?.label ?? "";
  const labelOf = (id: string) => nodes.find((node) => node.id === id)?.label ?? id;

  return (
    <div className={cn("layout-grid gap-y-12", className)}>
      <div className={cn("col-span-4 md:col-span-12", split && "lg:col-span-8")}>
        {filterable ? (
          <div role="group" aria-label={labels.filter} className="mb-10 flex flex-wrap gap-2">
            {[{ id: null as string | null, label: labels.all ?? "" }, ...groups].map((group) => {
              const pressed = filter === group.id;
              return (
                <button
                  key={group.id ?? "all"}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setFilter(group.id)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors duration-300",
                    pressed ? "border-paper bg-paper text-ink" : "border-line-strong text-paper-dim hover:border-paper hover:text-paper",
                  )}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <div ref={area} role="group" aria-label={labels.graph} className="relative grid gap-x-[clamp(2.5rem,7vw,7rem)] gap-y-10 sm:grid-cols-3">
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            {paths.map((path) => {
              const touches = path.from === active || path.to === active;
              const state = touches ? "active" : hovered ? "dim" : "idle";
              return <path key={path.key} d={path.d} className="graph-edge" data-state={state} />;
            })}
          </svg>

          {groups.map((group) => {
            const members = nodes.filter((node) => node.group === group.id);
            return (
              <div key={group.id} className="relative">
                <h3 className="mb-4 flex items-baseline gap-2 font-sans text-sm text-paper-faint">
                  {group.label}
                  <span className="font-mono text-micro">{String(members.length).padStart(2, "0")}</span>
                </h3>
                <ul className="flex flex-col items-start gap-2.5">
                  {members.map((node) => {
                    const isActive = node.id === active;
                    const isNeighbor = activeNeighbors.has(node.id);
                    const outOfFilter = filter !== null && node.group !== filter;
                    const dimmed = outOfFilter || (hovered !== null && !isActive && !isNeighbor);
                    return (
                      <li key={node.id}>
                        <button
                          ref={(element) => {
                            if (element) buttons.current.set(node.id, element);
                            else buttons.current.delete(node.id);
                          }}
                          type="button"
                          aria-pressed={node.id === selected}
                          aria-describedby={`${uid}-detail`}
                          onClick={() => setSelected(node.id)}
                          onFocus={() => setSelected(node.id)}
                          onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(node.id)}
                          onPointerLeave={() => setHovered(null)}
                          className={cn(
                            "rounded-full border px-4 py-2 text-left transition-[background-color,border-color,color,opacity] duration-300",
                            monoLabels ? "font-mono text-[0.8rem]" : "text-sm",
                            isActive
                              ? "border-marker bg-marker text-ink"
                              : isNeighbor
                                ? "border-marker text-paper"
                                : "border-line-strong text-paper-dim hover:text-paper",
                            dimmed && "opacity-35",
                          )}
                        >
                          {node.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className={cn("col-span-4 md:col-span-12", split && "lg:col-span-4")}>
        <div id={`${uid}-detail`} className={cn("border-t border-line-strong pt-6", split && "lg:sticky lg:top-28")}>
          <p className="text-sm text-paper-faint">{groupLabel(activeNode.group)}</p>
          <p className="mt-2 font-display text-title font-light text-paper">{activeNode.label}</p>
          <p className="mt-4 max-w-[46ch] text-paper-dim">{activeNode.note}</p>
          {activeNeighbors.size > 0 ? (
            <div className="mt-6">
              <p className="text-sm text-paper-faint">{labels.connects}</p>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {[...activeNeighbors].map((id) => (
                  <li key={id}>
                    <button type="button" onClick={() => setSelected(id)} className="link-line font-mono text-sm text-paper">
                      {labelOf(id)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {labels.hint ? <p className="mt-8 text-micro text-paper-faint">{labels.hint}</p> : null}
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {`${selectedNode.label}. ${selectedNode.note}`}
        </p>
      </div>
    </div>
  );
}
