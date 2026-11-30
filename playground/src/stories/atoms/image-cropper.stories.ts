import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

type Cropper = HTMLElement & { load: (files: File[]) => Promise<void> };

const meta: Meta = {
  title: 'Atoms/Image Cropper',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const output = (e: Event) =>
  (e.currentTarget as HTMLElement).querySelector('output') as HTMLOutputElement;

export const Default: Story = {
  render: () => html`
    <div style="display:flex;gap:1.5rem;flex-wrap:wrap;align-items:flex-start;"
      @genova-crop=${(e: CustomEvent) => {
        const { mimeType, width, height, blob } = e.detail.result;
        output(e).textContent = `${mimeType} ${width}x${height}, ${blob.size} bytes`;
      }}
      @genova-crop-cancel=${(e: Event) => { output(e).textContent = 'Cancelado'; }}>
      <div>
        <input type="file" accept=".jpg,.jpeg,.png,.webp" aria-label="Imagem"
          @change=${(e: Event) => {
            const input = e.target as HTMLInputElement;
            const root = input.parentElement as HTMLElement;
            void (root.querySelector('genova-image-cropper') as Cropper)
              .load(Array.from(input.files ?? []));
            input.value = '';
          }} />
        <genova-image-cropper></genova-image-cropper>
      </div>
      <output></output>
    </div>
  `,
};
