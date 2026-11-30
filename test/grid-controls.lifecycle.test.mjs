import assert from "node:assert/strict";
import { test } from "node:test";
import { installDom, until } from "./scope-dom.mjs";

const window = installDom();
const { createElement: h, StrictMode, act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { GridControlsProvider, GridControl, useGridControls } = await import(
  "../dist/react-datagrid.js"
);

test("scope lifecycle, nested ownership and explicit overrides", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const mounts = [];
  const releases = [];
  const mount = (target, grid, signal) => {
    mounts.push(grid);
    target.append(document.createElement("revo-grid"));
    return () => {
      assert.equal(signal.aborted, true);
      releases.push(grid);
    };
  };
  const observed = new Map();
  function Probe({ id }) {
    observed.set(id, useGridControls());
    return null;
  }
  const flush = () => act(async () => {});
  const render = (key, grid) =>
    act(async () => {
      root.render(
        h(
          StrictMode,
          null,
          h(
            GridControlsProvider,
            null,
            h(Probe, { id: "outer" }),
            h(GridControl, { grid, mount }),
            key && h("revo-grid", { id: "outer", key }),
            h(
              GridControlsProvider,
              null,
              h(Probe, { id: "inner" }),
              h("revo-grid", { id: "inner" }),
            ),
          ),
        ),
      );
    });
  try {
    await render(1);
    const first = host.querySelector("#outer");
    const inner = host.querySelector("#inner");
    assert.equal(observed.get("outer"), null);
    assert.equal(mounts.length, 0);
    await act(async () => inner.initialize());
    await until(() => assert.equal(observed.get("inner"), inner), flush);
    assert.equal(observed.get("outer"), null);
    await act(async () => first.initialize());
    await until(() => assert.deepEqual(mounts, [first]), flush);
    assert.equal(observed.get("outer"), first);
    await render(1, first);
    assert.deepEqual(mounts, [first]);
    await render(1, null);
    await until(() => assert.deepEqual(releases, [first]), flush);
    await render(1);
    await until(() => assert.deepEqual(mounts, [first, first]), flush);
    await render(2);
    const second = host.querySelector("#outer");
    assert.notEqual(second, first);
    await until(() => assert.equal(observed.get("outer"), null), flush);
    await act(async () => second.initialize());
    await until(() => assert.equal(mounts.at(-1), second), flush);
    await render(null);
    await until(() => assert.equal(observed.get("outer"), null), flush);
    assert.deepEqual(releases, [first, first, second]);
    assert.equal(observed.get("inner"), inner);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    await window.happyDOM.close();
  }
});
