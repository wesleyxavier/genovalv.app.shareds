import { svg, type SVGTemplateResult } from 'lit';

/** Default person-in-circle SVG rendered when no photo is set. */
export function defaultAvatarSvg(hidden: boolean): SVGTemplateResult {
  return svg`<svg class="default-avatar" viewBox="0 0 64 64" fill="none"
    aria-hidden=${hidden ? 'true' : 'false'}>
    <circle cx="32" cy="32" r="30" stroke="currentColor" stroke-width="2" opacity="0.25" />
    <circle cx="32" cy="24" r="10" fill="currentColor" opacity="0.7" />
    <path d="M14 52c2.5-9.5 10-14 18-14s15.5 4.5 18 14" fill="currentColor" opacity="0.7" />
  </svg>`;
}
