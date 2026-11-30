/* eslint-disable */
/* tslint:disable */
/* auto-generated react proxies */
import { createReactComponent } from './react-component-lib';
import { defineCustomElements } from '@revolist/revogrid/loader';

import type { JSX } from '@revolist/revogrid';
export * from '@revolist/revogrid/loader';
export * from '@revolist/revogrid';
export { type EditorType, EditorAdapter } from './editor.adapter';

export const RevoGrid = /*@__PURE__*/ createReactComponent<
  JSX.RevoGrid,
  HTMLRevoGridElement
>('revo-grid', undefined, undefined, defineCustomElements);
export {
  Template,
  type ReactElement,
  type RenderedComponent,
} from './renderer';
export { Editor } from './editor';

export { useTemplates, type ReactTemplateOwner } from './component-template';

export {
  GridControlsProvider,
  GridControl,
  useGridControls,
} from './grid-controls';
