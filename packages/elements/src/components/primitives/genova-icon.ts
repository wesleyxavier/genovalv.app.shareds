import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { etapa1BaseStyles } from '../../styles/etapa1-base.css';
import { iconShape } from './genova-icon.paths';

export class GenovaIconElement extends LitElement {
  static override styles = [
    etapa1BaseStyles,
    css`
      :host { display: inline-flex; align-items: center; justify-content: center; }
      svg { display: block; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    `,
  ];

  @property({ type: String }) name: string = 'check';
  @property({ type: Number }) size = 18;
  @property({ type: String }) label = '';

  override render() {
    return html`<svg width=${this.size} height=${this.size} viewBox="0 0 24 24"
      role=${this.label ? 'img' : nothing} aria-label=${this.label || nothing}
      aria-hidden=${this.label ? nothing : 'true'}>${iconShape(this.name)}</svg>`;
  }
}
