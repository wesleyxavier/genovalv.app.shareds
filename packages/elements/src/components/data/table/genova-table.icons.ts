import { html, type TemplateResult } from 'lit';
import type { TableActionIcon } from '@genovalv/core';
import { ICON_SHAPES } from '../../primitives/genova-icon.paths';

export function renderTableIcon(icon: TableActionIcon): TemplateResult {
  return html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
    focusable="false">${ICON_SHAPES[icon]}</svg>`;
}
