import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import {
  GridControl,
  GridControlsProvider,
  useGridControls,
} from '../dist/react-datagrid.js';

test('scope and controls render on the server without a DOM', () => {
  assert.equal(typeof window, 'undefined');
  assert.equal(typeof document, 'undefined');
  function Probe() {
    assert.equal(useGridControls(), null);
    return h('span', null, 'waiting');
  }
  const html = renderToString(
    h(
      GridControlsProvider,
      null,
      h(Probe),
      h(GridControl, {
        mount() {
          throw new Error('Mounted during SSR');
        },
      }),
      h('revo-grid'),
    ),
  );
  assert.match(html, /data-rv-grid-controls-scope/);
  assert.match(html, /waiting/);
});
