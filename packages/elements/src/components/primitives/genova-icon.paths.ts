import { svg, type SVGTemplateResult } from 'lit';

/** Single catalogue of icon shapes, drawn on a 24x24 grid. */
export const ICON_SHAPES = {
  edit: svg`<path d="M4 20l1-4L16 5a2.1 2.1 0 013 3L8 19l-4 1z"></path>`,
  block: svg`<circle cx="12" cy="12" r="8.5"></circle><path d="M6 6l12 12"></path>`,
  enable: svg`<circle cx="12" cy="12" r="8.5"></circle><path d="M8 12.5l2.8 2.8L16.5 9.5"></path>`,
  delete: svg`<path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v5M14 11v5"></path>`,
  lock: svg`<rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 018 0v3"></path>`,
  camera: svg`<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"></path><circle cx="12" cy="13" r="3.5"></circle>`,
  upload: svg`<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 20h14"></path>`,
  'chevron-right': svg`<path d="M9 6l6 6-6 6"></path>`,
  check: svg`<path d="M5 13l4 4L19 7"></path>`,
  close: svg`<path d="M6 18L18 6M6 6l12 12"></path>`,
  plus: svg`<path d="M12 5v14M5 12h14"></path>`,
  search: svg`<path d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"></path>`,
  info: svg`<path d="M12 16v-4m0-4h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z"></path>`,
  warning: svg`<path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path>`,
  chevron: svg`<path d="M9 18l6-6-6-6"></path>`,
  user: svg`<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"></path>`,
  'building-plus': svg`<path d="M3 21h10M5 21V5a1 1 0 011-1h6a1 1 0 011 1v16M8 8h2M8 12h2M8 16h2M18 11v6M15 14h6"></path>`,
} satisfies Record<string, SVGTemplateResult>;

export type IconName = keyof typeof ICON_SHAPES;

export function iconShape(name: string): SVGTemplateResult {
  return Object.hasOwn(ICON_SHAPES, name) ? ICON_SHAPES[name as IconName] : ICON_SHAPES.info;
}
