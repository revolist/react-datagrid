import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { mountGridControl, observeScopedGrid } from "@revolist/revogrid";
import type { GridControlMount } from "@revolist/revogrid";

const GridContext = createContext<HTMLRevoGridElement | null>(null);
/** Read the ready grid in the nearest provider, or null when unavailable. */
export function useGridControls(): HTMLRevoGridElement | null {
  return useContext(GridContext);
}
/** Connect descendant controls to the single grid inside this provider. */
export function GridControlsProvider({ children }: { children?: ReactNode }) {
  const [grid, setGrid] = useState<HTMLRevoGridElement | null>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (host.current) {
      return observeScopedGrid(host.current, setGrid);
    }
  }, []);
  return createElement(
    GridContext.Provider,
    { value: grid },
    createElement(
      "div",
      {
        ref: host,
        "data-rv-grid-controls-scope": "",
        style: { display: "contents" },
      },
      children,
    ),
  );
}
/** Mount a custom control for the scoped grid. */
export function GridControl({
  grid,
  mount,
}: {
  grid?: HTMLRevoGridElement | null;
  mount: GridControlMount;
}) {
  const scope = useGridControls();
  const current = grid === undefined ? scope : grid;
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (host.current && current) {
      return mountGridControl(host.current, current, mount);
    }
  }, [current, mount]);
  return createElement("div", { ref: host });
}
export type { GridControlMount } from "@revolist/revogrid";
