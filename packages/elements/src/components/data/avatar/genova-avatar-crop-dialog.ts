import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import {
  AVATAR_UPLOAD_CONFIG, createTranslator, formatFileSize,
  type PhotoCropResult, type PhotoRejectReason,
} from '@genovalv/core';
import { etapa1BaseStyles } from '../../../styles/etapa1-base.css';
import { cropDialogStyles } from './crop-dialog.styles';
import { renderPicker } from './crop-dialog.template';
import { cropStage, drawPreview } from '../../media/crop/crop-stage';
import { CropSession } from '../../media/crop/crop-session';

const REJECT_KEYS = {
  'invalid-type': 'avatar.rejectInvalidType', 'file-too-large': 'avatar.rejectTooLarge',
  'multiple-files': 'avatar.rejectMultiple', unreadable: 'avatar.rejectUnreadable',
} as const;

/** Internal to `genova-avatar`: talks through callbacks, never through public events. */
export class GenovaAvatarCropDialogElement extends LitElement {
  static override styles = [etapa1BaseStyles, cropDialogStyles];

  @property({ type: String }) locale = 'pt-BR';
  @property({ type: Number }) maxSizeBytes = AVATAR_UPLOAD_CONFIG.maxSizeBytes;
  @property({ attribute: false }) onConfirm?: (result: PhotoCropResult<Blob>) => void;
  @property({ attribute: false }) onReject?: (reason: PhotoRejectReason) => void;
  @property({ attribute: false }) onDismiss?: () => void;

  private readonly session = new CropSession(this);
  private readonly stage = cropStage(this.session, () => this.shadowRoot);

  private get dialog(): HTMLDialogElement | null {
    return this.shadowRoot?.querySelector('dialog') ?? null;
  }

  async open(files?: readonly File[]): Promise<void> {
    await this.updateComplete;
    const dialog = this.dialog;
    if (!dialog || dialog.hasAttribute('open')) return;
    this.session.reset();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    if (files) await this.acceptFiles(files);
  }

  private async acceptFiles(files: readonly File[]): Promise<void> {
    const reason = await this.session.load(files, this.maxSizeBytes);
    if (reason) this.onReject?.(reason);
  }

  private close(): void {
    const dialog = this.dialog;
    if (!dialog?.hasAttribute('open')) return;
    if (typeof dialog.close === 'function') dialog.close();
    dialog.removeAttribute('open');
    this.session.reset();
    this.onDismiss?.();
  }

  private async confirm(): Promise<void> {
    try {
      const result = await this.session.crop();
      if (!result) return;
      this.close();
      this.onConfirm?.(result);
    } catch {
      this.session.reset();
      this.session.error = 'unreadable';
      this.requestUpdate();
      this.onReject?.('unreadable');
    }
  }

  protected override updated(): void {
    drawPreview(this.session, this.shadowRoot);
  }

  override render() {
    const t = createTranslator(this.locale);
    const size = formatFileSize(this.maxSizeBytes);
    const { bitmap, error, view } = this.session;
    return html`
      <dialog aria-labelledby="title" @input=${(e: Event) => e.stopPropagation()}
        @cancel=${(e: Event) => { e.preventDefault(); this.close(); }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Escape') { e.preventDefault(); this.close(); }
        }}>
        <h2 id="title">${t('avatar.dialogTitle')}</h2>
        ${error ? html`<p class="dialog-error" role="alert">${t(REJECT_KEYS[error], { size })}</p>` : nothing}
        ${bitmap
          ? this.stage({ moveHint: t('avatar.moveHint'), zoom: t('avatar.zoom') }, view.zoom)
          : renderPicker(t, size, { onFiles: (files) => { void this.acceptFiles(files); } })}
        <div class="footer">
          <button type="button" class="cancel" @click=${() => this.close()}>${t('avatar.cancel')}</button>
          <button type="button" class="confirm" ?disabled=${!bitmap}
            @click=${() => { void this.confirm(); }}>${t('avatar.confirm')}</button>
        </div>
      </dialog>
    `;
  }
}
