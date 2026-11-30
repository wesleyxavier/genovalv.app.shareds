// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { registerGenovaElements } from '../src';

type IconEl = HTMLElement & { name: string; label: string; updateComplete: Promise<boolean> };

const NAMES = [
  'edit', 'block', 'enable', 'delete', 'lock', 'camera', 'upload', 'chevron-right',
  'check', 'close', 'plus', 'search', 'info', 'warning', 'chevron', 'user',
];

async function icon(name: string, label = ''): Promise<SVGSVGElement> {
  const el = document.createElement('genova-icon') as IconEl;
  Object.assign(el, { name, label });
  document.body.appendChild(el);
  await el.updateComplete;
  return el.shadowRoot!.querySelector('svg')!;
}

const shapes = (svg: SVGSVGElement) => svg.innerHTML.replace(/<!--.*?-->/g, '').trim();

describe('genova-icon catalogue', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => { document.body.innerHTML = ''; });

  it('draws a shape for every name', async () => {
    const info = shapes(await icon('info'));
    for (const name of NAMES) {
      const drawn = shapes(await icon(name));
      expect(drawn, name).toMatch(/<(path|rect|circle)/);
      if (name !== 'info') expect(drawn, name).not.toBe(info);
    }
  });

  it('falls back to info for an unknown name', async () => {
    const info = shapes(await icon('info'));
    expect(shapes(await icon('nope'))).toBe(info);
    expect(shapes(await icon('toString'))).toBe(info);
  });

  it('is an image only when labelled', async () => {
    const named = await icon('lock', 'Bloqueado');
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Bloqueado');
    expect(named.hasAttribute('aria-hidden')).toBe(false);
    const decorative = await icon('lock');
    expect(decorative.getAttribute('aria-hidden')).toBe('true');
    expect(decorative.hasAttribute('aria-label')).toBe(false);
  });
});
