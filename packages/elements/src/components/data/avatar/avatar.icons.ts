import { html, svg, type SVGTemplateResult, type TemplateResult } from 'lit';

export type AvatarIcon = 'camera' | 'upload' | 'check' | 'warning';

const PATHS: Record<AvatarIcon, SVGTemplateResult> = {
  camera: svg`<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"></path><circle cx="12" cy="13" r="3.5"></circle>`,
  upload: svg`<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 20h14"></path>`,
  check: svg`<path d="M5 12.5l4.5 4.5L19 7.5"></path>`,
  warning: svg`<path d="M12 4l9 16H3z"></path><path d="M12 10v4M12 17v.5"></path>`,
};

export function avatarIcon(icon: AvatarIcon): TemplateResult {
  return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
    focusable="false">${PATHS[icon]}</svg>`;
}
