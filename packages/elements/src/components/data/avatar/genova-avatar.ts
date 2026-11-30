import { LitElement, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import {
  AVATAR_UPLOAD_CONFIG, createTranslator, type PhotoCropResult, type PhotoRejectReason,
  type PhotoUploadState,
} from '@genovalv/core';
import { registerCustomElement } from '../../../register';
import { etapa1BaseStyles } from '../../../styles/etapa1-base.css';
import { renderEditButton } from './avatar-button.template';
import { avatarDragHandlers } from './avatar-drag';
import { avatarEditStyles } from './avatar-edit.styles';
import { UploadSettleController } from './avatar-upload';
import { avatarStyles } from './avatar.styles';
import { dimensions, liveMessage, renderFace, renderUploadMarks } from './avatar.template';
import { GenovaAvatarCropDialogElement } from './genova-avatar-crop-dialog';

registerCustomElement('genova-avatar-crop-dialog', GenovaAvatarCropDialogElement);

export class GenovaAvatarElement extends LitElement {
  static override styles = [etapa1BaseStyles, avatarStyles, avatarEditStyles];

  @property({ type: String }) name = 'Genova User';
  @property({ type: String }) src = '';
  @property({ type: Number }) size = 40;
  @property({ type: String }) initials = '';
  @property({ type: Boolean }) editable = false;
  @property({ type: Boolean }) loading = false;
  @property({ type: String, attribute: 'upload-state' }) uploadState: PhotoUploadState = 'idle';
  @property({ type: Number, attribute: 'upload-progress' }) uploadProgress = 0;
  @property({ type: Number, attribute: 'max-size-bytes' }) maxSizeBytes = AVATAR_UPLOAD_CONFIG.maxSizeBytes;
  @property({ type: Boolean }) decorative = false;
  @property({ type: String }) locale = 'pt-BR';
  @state() private imageFailed = false;
  @state() private dragging = false;

  private readonly drag = avatarDragHandlers({
    isBusy: () => this.uploadState === 'uploading',
    setDragging: (dragging) => { this.dragging = dragging; },
    onFiles: (files) => { this.openDialog(files); },
  });

  constructor() {
    super();
    new UploadSettleController(this);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('src')) this.imageFailed = false;
  }

  private get derivedInitials(): string {
    return this.initials || this.name.trim().split(/\s+/).slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '').join('') || 'G';
  }

  private openDialog(files?: File[]): void {
    if (this.uploadState === 'uploading') return;
    const dialog = this.shadowRoot?.querySelector<GenovaAvatarCropDialogElement>('genova-avatar-crop-dialog');
    void dialog?.open(files);
  }

  private emit(type: string, detail: PhotoCropResult<Blob> | { reason: PhotoRejectReason }): void {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  override render() {
    const t = createTranslator(this.locale);
    const hidden = this.decorative ? 'true' : nothing;
    if (this.loading) {
      return html`<span class="root" aria-hidden=${hidden}><span class="avatar skeleton" role="status"
        style=${dimensions(this.size)} aria-label=${t('avatar.loading')}></span></span>`;
    }
    const face = {
      name: this.name, size: this.size, initials: this.derivedInitials,
      src: this.imageFailed ? '' : this.src,
      onImageError: () => { this.imageFailed = true; },
    };
    return html`
      <span class="root" style=${`--gnv-avatar-size:${this.size}px`} aria-hidden=${hidden} data-upload=${this.uploadState} data-drag=${this.dragging}>
        ${this.editable
          ? renderEditButton(t, {
            face, uploadState: this.uploadState, drag: this.drag, onActivate: () => this.openDialog(),
          })
          : renderFace(face, true)}
        ${renderUploadMarks(t, this.uploadState, this.uploadProgress)}
        <span class="live" aria-live="polite">${liveMessage(t, this.uploadState)}</span>
      </span>
      ${this.editable ? html`<genova-avatar-crop-dialog .locale=${this.locale}
        .maxSizeBytes=${this.maxSizeBytes}
        .onReject=${(reason: PhotoRejectReason) => this.emit('genova-photo-reject', { reason })}
        .onConfirm=${(result: PhotoCropResult<Blob>) => {
          if (this.uploadState === 'error') this.uploadState = 'idle';
          this.emit('genova-photo-crop', result);
        }}
        .onDismiss=${() => this.shadowRoot?.querySelector<HTMLButtonElement>('.avatar-button')?.focus()}
      ></genova-avatar-crop-dialog>` : nothing}
    `;
  }
}
