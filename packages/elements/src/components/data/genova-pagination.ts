import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { computePaginationRange, createTranslator, type PaginationSummary } from '@genovalv/core';
import { etapa1BaseStyles } from '../../styles/etapa1-base.css';
import { paginationStyles } from './genova-pagination.styles';

export class GenovaPaginationElement extends LitElement {
  static override styles = [etapa1BaseStyles, paginationStyles];

  @property({ type: Number }) page = 1;
  @property({ type: Number, attribute: 'page-size' }) pageSize = 10;
  @property({ type: Number, attribute: 'total-items' }) totalItems = 0;
  @property({ type: String, reflect: true }) variant: 'numbered' | 'compact' = 'numbered';
  @property({ type: String }) locale = 'pt-BR';

  private goTo(target: number): void {
    this.dispatchEvent(new CustomEvent('genova-page-change', { detail: { page: target }, bubbles: true, composed: true }));
  }

  private renderPages(info: PaginationSummary) {
    const pages = Array.from({ length: info.totalPages }, (_, i) => i + 1);
    return pages.map((p) => html`
      <button type="button" data-active=${p === info.currentPage}
        @click=${() => this.goTo(p)}>${p}</button>
    `);
  }

  override render() {
    const info = computePaginationRange(this.page, this.pageSize, this.totalItems);
    const t = createTranslator(this.locale);
    const compact = this.variant === 'compact';
    const range = { start: info.start, end: info.end, total: info.totalItems };
    return html`
      <div class="wrap">
        <span class="summary">${compact && info.totalItems === 0
          ? t('pagination.empty')
          : t('pagination.range', range)}</span>
        <div class="controls" role="navigation" aria-label=${t('pagination.label')}>
          <button type="button" ?disabled=${info.currentPage <= 1}
            aria-label=${t('pagination.previous')}
            @click=${() => this.goTo(info.currentPage - 1)}>&lt;</button>
          ${compact ? nothing : this.renderPages(info)}
          <button type="button" ?disabled=${info.currentPage >= info.totalPages}
            aria-label=${t('pagination.next')}
            @click=${() => this.goTo(info.currentPage + 1)}>&gt;</button>
        </div>
      </div>
    `;
  }
}
