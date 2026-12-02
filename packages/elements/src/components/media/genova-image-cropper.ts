import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import {
  AVATAR_MAX_OUTPUT_SIZE, AVATAR_UPLOAD_CONFIG, createTranslator, formatFileSize,
  type PhotoRejectReason,
} from '@genovalv/core';
import { etapa1BaseStyles } from '../../styles/etapa1-base.css';
import { CropSession } from './crop/crop-session';
import { cropStage, drawPreview } from './crop/crop-stage';
import { cropStageStyles } from './crop/crop-stage.styles';
import { imageCropperStyles } from './genova-image-cropper.styles';

const REJECT_KEYS = {
  'invalid-type': 'avatar.rejectInvalidType', 'file-too-large': 'avatar.rejectTooLarge',
  'multiple-files': 'avatar.rejectMultiple', unreadable: 'avatar.rejectUnreadable',
} as const;

/** Square crop with drag, zoom and keyboard; always delivers a 512x512 WebP. */
export class GenovaImageCropperElement extends LitElement {
  static override styles = [etapa1BaseStyles, cropStageStyles, imageCropperStyles];

  @property({ type: String }) locale = 'pt-BR';
  @property({ type: Number }) maxSizeBytes = AVATAR_UPLOAD_CONFIG.maxSizeBytes;

  private readonly session = new CropSession(this, {
    resolveMimeType: () => 'image/webp', size: AVATAR_MAX_OUTPUT_SIZE,
  });
  private readonly stage = cropStage(this.session, () => this.shadowRoot);

  async load(files: readonly File[]): Promise<void> {
    const reason = await this.session.load(files, this.maxSizeBytes);
    if (reason) this.reject(reason);
  }

  private emit(type: string, detail?: unknown): void {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  private reject(reason: PhotoRejectReason): void {
    this.emit('genova-crop-reject', { reason });
  }

  private cancel(): void {
    this.session.reset();
    this.emit('genova-crop-cancel');
  }

  private async confirm(): Promise<void> {
    try {
      const result = await this.session.crop();
      if (!result) return;
      this.session.reset();
      this.emit('genova-crop', { result });
    } catch {
      this.session.reset();
      this.session.error = 'unreadable';
      this.requestUpdate();
      this.reject('unreadable');
    }
  }

  protected override updated(): void {
    drawPreview(this.session, this.shadowRoot);
  }

  override render() {
    const t = createTranslator(this.locale);
    const { bitmap, error, view } = this.session;
    const size = formatFileSize(this.maxSizeBytes);
    return html`
      ${error ? html`<p class="error" role="alert">${t(REJECT_KEYS[error], { size })}</p>` : nothing}
      <div @input=${(e: Event) => e.stopPropagation()}>
        ${bitmap
          ? this.stage({ moveHint: t('imageCrop.moveHint'), zoom: t('imageCrop.zoom') }, view.zoom)
          : nothing}
      </div>
      <div class="footer">
        <button type="button" class="cancel" @click=${() => this.cancel()}>${t('imageCrop.cancel')}</button>
        <button type="button" class="confirm" ?disabled=${!bitmap}
          @click=${() => { void this.confirm(); }}>${t('imageCrop.confirm')}</button>
      </div>
    `;
  }
}
