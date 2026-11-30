import { html, svg, type SVGTemplateResult, type TemplateResult } from 'lit';
import type { TableActionIcon } from '@genovalv/core';

const PATHS: Record<TableActionIcon, SVGTemplateResult> = {
  edit: svg`<path d="M4 20l1-4L16 5a2.1 2.1 0 013 3L8 19l-4 1z"></path>`,
  block: svg`<circle cx="12" cy="12" r="8.5"></circle><path d="M6 6l12 12"></path>`,
  enable: svg`<circle cx="12" cy="12" r="8.5"></circle><path d="M8 12.5l2.8 2.8L16.5 9.5"></path>`,
  delete: svg`<path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v5M14 11v5"></path>`,
  lock: svg`<rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 018 0v3"></path>`,
  'chevron-right': svg`<path d="M9 6l6 6-6 6"></path>`,
};

export function renderTableIcon(icon: TableActionIcon): TemplateResult {
  return html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
    focusable="false">${PATHS[icon]}</svg>`;
}
