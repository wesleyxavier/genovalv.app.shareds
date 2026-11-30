import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { registerGenovaElements } from '../src';

type PaginationEl = HTMLElement & {
  page: number;
  pageSize: number;
  totalItems: number;
  variant: 'numbered' | 'compact';
  locale: string;
  updateComplete: Promise<boolean>;
};

async function mount(props: Partial<PaginationEl>): Promise<PaginationEl> {
  const el = document.createElement('genova-pagination') as PaginationEl;
  Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const buttons = (el: PaginationEl) =>
  Array.from(el.shadowRoot?.querySelectorAll('button') ?? []);
const summary = (el: PaginationEl) => el.shadowRoot?.querySelector('.summary')?.textContent?.trim();
const labels = (el: PaginationEl) => [
  el.shadowRoot?.querySelector('[role="navigation"]')?.getAttribute('aria-label'),
  buttons(el)[0]?.getAttribute('aria-label'),
  buttons(el).at(-1)?.getAttribute('aria-label'),
];

describe('genova-pagination variants', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => { document.body.innerHTML = ''; });

  it('keeps numbered as the default variant in pt-BR', async () => {
    const el = await mount({ page: 1, pageSize: 10, totalItems: 25 });
    expect(el.variant).toBe('numbered');
    expect(summary(el)).toBe('1–10 de 25');
    expect(buttons(el)).toHaveLength(5);
    expect(labels(el)).toEqual(['Paginação', 'Anterior', 'Próxima']);
  });

  it('shows only previous and next in compact, disabled on a single page', async () => {
    const el = await mount({ variant: 'compact', page: 1, pageSize: 10, totalItems: 6 });
    expect(summary(el)).toBe('1–6 de 6');
    expect(buttons(el)).toHaveLength(2);
    expect(buttons(el).every((b) => b.disabled)).toBe(true);
  });

  it('accepts the variant attribute', async () => {
    document.body.innerHTML = '<genova-pagination variant="compact" total-items="6"></genova-pagination>';
    const el = document.body.firstElementChild as PaginationEl;
    await el.updateComplete;
    expect(buttons(el)).toHaveLength(2);
  });

  it('shows "0 de 0" for an empty compact list and keeps numbered unchanged', async () => {
    const compact = await mount({ variant: 'compact', totalItems: 0 });
    expect(summary(compact)).toBe('0 de 0');
    const numbered = await mount({ totalItems: 0 });
    expect(summary(numbered)).toBe('0–0 de 0');
  });

  it.each([
    ['en-US', '1–6 of 6', '0 of 0', ['Pagination', 'Previous', 'Next']],
    ['es-ES', '1–6 de 6', '0 de 0', ['Paginación', 'Anterior', 'Siguiente']],
  ])('translates both variants to %s', async (locale, range, empty, expected) => {
    for (const variant of ['numbered', 'compact'] as const) {
      const el = await mount({ variant, locale, totalItems: 6 });
      expect(summary(el)).toBe(range);
      expect(labels(el)).toEqual(expected);
    }
    expect(summary(await mount({ variant: 'compact', locale, totalItems: 0 }))).toBe(empty);
  });

  it('emits genova-page-change with { page } in compact', async () => {
    const el = await mount({ variant: 'compact', page: 2, pageSize: 10, totalItems: 25 });
    const pages: number[] = [];
    el.addEventListener('genova-page-change', (e) => pages.push((e as CustomEvent<{ page: number }>).detail.page));
    buttons(el)[0]?.click();
    buttons(el)[1]?.click();
    expect(pages).toEqual([1, 3]);
  });
});
