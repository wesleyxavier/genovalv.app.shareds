import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { GenovaAvatarElement, registerGenovaElements } from '../src';
import { all, dropEvent, find, imageFile, mountAvatar, text } from './avatar.fixtures';

const dialogOf = (el: Awaited<ReturnType<typeof mountAvatar>>) =>
  find(el, 'genova-avatar-crop-dialog')?.shadowRoot?.querySelector('dialog');

describe('genova-avatar display and upload states', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });

  it('keeps the current read-only usage: default SVG, size 40, no button', async () => {
    const el = await mountAvatar({ name: 'Admin Demo' });
    expect(find(el, 'svg.default-avatar')).toBeTruthy();
    expect(find(el, '.initials')).toBeNull();
    expect(find(el, '.avatar')?.getAttribute('style')).toContain('width:40px');
    expect(find(el, 'button')).toBeNull();
  });

  it('shows the photo with the name as alternative text', async () => {
    const el = await mountAvatar({ name: 'Admin Demo', src: 'a.png' });
    expect(find(el, 'img')?.getAttribute('alt')).toBe('Admin Demo');
  });

  it('keeps initials prop for compatibility but renders default SVG', async () => {
    expect(find(await mountAvatar({ name: 'Admin Demo', initials: 'ZZ' }), 'svg.default-avatar')).toBeTruthy();
    expect(find(await mountAvatar({ name: '  ' }), 'svg.default-avatar')).toBeTruthy();
  });

  it('shows a translated placeholder while loading', async () => {
    const el = await mountAvatar({ loading: true, src: 'a.png', locale: 'en-US' });
    expect(find(el, '.avatar.skeleton')?.getAttribute('aria-label')).toBe('Loading');
    expect(find(el, 'img')).toBeNull();
  });

  it('falls back to initials on image error and retries a new src', async () => {
    const el = await mountAvatar({ name: 'Admin Demo', src: 'broken.png' });
    find(el, 'img')?.dispatchEvent(new Event('error'));
    await el.updateComplete;
    expect(find(el, 'svg.default-avatar')).toBeTruthy();
    el.src = 'other.png';
    await el.updateComplete;
    expect(find(el, 'img')?.getAttribute('src')).toBe('other.png');
  });

  it('hides a decorative avatar from screen readers', async () => {
    const el = await mountAvatar({ decorative: true });
    expect(find(el, '.root')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no edit affordance and ignores dropped files when not editable', async () => {
    const el = await mountAvatar({ size: 72 });
    for (const selector of ['button', '.camera-badge', '.hint', 'genova-avatar-crop-dialog']) {
      expect(find(el, selector)).toBeNull();
    }
    const drop = dropEvent('drop', [imageFile()]);
    find(el, '.root')?.dispatchEvent(drop);
    expect(drop.defaultPrevented).toBe(false);
  });

  it('offers a translated button with hint that opens the dialog', async () => {
    const el = await mountAvatar({ editable: true, size: 72, name: 'Admin Demo' });
    const button = find(el, 'button.avatar-button') as HTMLButtonElement;
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Alterar foto de Admin Demo');
    expect(text(el, '.hint')).toBe('Alterar foto');
    button.click();
    await el.updateComplete;
    expect(dialogOf(el)?.hasAttribute('open')).toBe(true);
  });

  it('exposes the size to the badges and marks, not only to the circle', async () => {
    const el = await mountAvatar({ editable: true, size: 72 });
    expect(find(el, '.root')?.getAttribute('style')).toContain('--gnv-avatar-size:72px');
  });

  it.each([72, 36, 32, 24])('stays circular and readable at %i px', async (size) => {
    for (const src of ['', 'a.png']) {
      const el = await mountAvatar({ name: 'Admin Demo', size, src });
      expect(find(el, '.avatar')?.getAttribute('style')).toContain(`width:${size}px;height:${size}px`);
      expect(find(el, '.root')?.getAttribute('style')).toContain(`--gnv-avatar-size:${size}px`);
    }
    const css = (GenovaAvatarElement.styles as Array<{ cssText: string }>).map((s) => s.cssText).join('');
    expect(css).toContain('max(0.5625rem, calc(var(--gnv-avatar-size, 40px) * 0.35))');
  });

  it('shows the camera badge only from 48 px', async () => {
    expect(find(await mountAvatar({ editable: true, size: 48 }), '.camera-badge')).toBeTruthy();
    expect(find(await mountAvatar({ editable: true, size: 36 }), '.camera-badge')).toBeNull();
  });

  it('shows ring and percentage while uploading and ignores new choices', async () => {
    const el = await mountAvatar({ editable: true, size: 72, uploadState: 'uploading', uploadProgress: 60 });
    expect(find(el, '[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('60');
    expect(text(el, '.percent')).toBe('60%');
    const button = find(el, 'button.avatar-button') as HTMLButtonElement;
    expect(button.getAttribute('aria-disabled')).toBe('true');
    button.click();
    const drop = dropEvent('drop', [imageFile()]);
    button.dispatchEvent(drop);
    await el.updateComplete;
    expect(drop.defaultPrevented).toBe(true);
    expect(dialogOf(el)?.hasAttribute('open')).toBe(false);
  });

  it('returns to idle 3 s after success and emits genova-upload-settled', async () => {
    vi.useFakeTimers();
    const el = await mountAvatar({ editable: true, size: 72 });
    const settled = vi.fn();
    document.body.addEventListener('genova-upload-settled', settled);
    el.uploadState = 'success';
    await el.updateComplete;
    expect(find(el, '.status-badge[data-status="success"] svg')).toBeTruthy();
    expect(text(el, '.live')).toBe('Foto atualizada');
    vi.advanceTimersByTime(2999);
    expect(el.uploadState).toBe('success');
    vi.advanceTimersByTime(1);
    expect(el.uploadState).toBe('idle');
    expect(settled).toHaveBeenCalledTimes(1);
  });

  it('cancels the success timer when disconnected', async () => {
    vi.useFakeTimers();
    const el = await mountAvatar({ uploadState: 'success' });
    const settled = vi.fn();
    el.addEventListener('genova-upload-settled', settled);
    el.remove();
    vi.advanceTimersByTime(5000);
    expect(settled).not.toHaveBeenCalled();
  });

  it('keeps the previous photo and the error mark after a failure', async () => {
    vi.useFakeTimers();
    const el = await mountAvatar({ editable: true, size: 72, src: 'old.png', uploadState: 'error' });
    vi.advanceTimersByTime(10000);
    expect(el.uploadState).toBe('error');
    expect(find(el, 'img')?.getAttribute('src')).toBe('old.png');
    expect(find(el, '.status-badge[data-status="error"] svg')).toBeTruthy();
    expect(text(el, '.live')).toBe('Falha no envio');
    expect(all(el, '.camera-badge')).toHaveLength(0);
  });
});
