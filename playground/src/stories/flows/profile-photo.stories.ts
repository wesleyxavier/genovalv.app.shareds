import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import { BROKEN_PHOTO, SAMPLE_PHOTO, simulateUpload, stateCard } from './profile-photo.helpers';

const meta: Meta = {
  title: 'Flows/Profile Photo',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const avatar = (src: string, state = 'idle', editable = true) => html`
  <genova-avatar size="72" name="Admin Demo" src=${src} upload-state=${state}
    upload-progress="60" ?editable=${editable}></genova-avatar>`;

const frame = (content: unknown) => html`
  <div style="display:flex;flex-wrap:wrap;gap:2rem 1rem;padding:1.5rem;background:#fff;">${content}</div>`;

export const States: Story = {
  render: () => frame([
    stateCard('Sem foto', 'Iniciais do nome', avatar('')),
    stateCard('Com foto', 'Câmera indica a edição', avatar(SAMPLE_PHOTO)),
    stateCard('Mouse em cima', 'Passe o mouse', avatar(SAMPLE_PHOTO)),
    stateCard('Foco (teclado)', 'Use Tab; Enter abre o modal', avatar(SAMPLE_PHOTO)),
    stateCard('Arquivo sobre a foto', 'Arraste um arquivo', avatar(SAMPLE_PHOTO)),
    stateCard('Enviando', 'Anel de progresso', avatar(SAMPLE_PHOTO, 'uploading')),
    stateCard('Foto atualizada', 'Volta ao normal em 3 s', avatar(SAMPLE_PHOTO, 'success')),
    stateCard('Falha no envio', 'Mantém a foto anterior', avatar(SAMPLE_PHOTO, 'error')),
    stateCard('Carregando', 'Espaço reservado',
      html`<genova-avatar size="72" loading></genova-avatar>`),
    stateCard('Imagem não carregou', 'Volta para as iniciais', avatar(BROKEN_PHOTO)),
    stateCard('Somente leitura', 'Sem permissão para trocar', avatar(SAMPLE_PHOTO, 'idle', false)),
  ]),
};

const simulated = (outcome: 'success' | 'error'): Story => ({
  render: () => frame(html`
    <div style="padding:2.5rem;">
      <genova-avatar size="72" name="Admin Demo" editable
        @genova-photo-crop=${simulateUpload(outcome)}></genova-avatar>
    </div>`),
});

export const SimulatedSuccess: Story = simulated('success');
export const SimulatedFailure: Story = simulated('error');

const pair = (size: number) => html`
  <span style="display:inline-flex;gap:0.75rem;align-items:center;">
    <genova-avatar size=${size} name="Admin Demo" src=${SAMPLE_PHOTO}></genova-avatar>
    <genova-avatar size=${size} name="Admin Demo"></genova-avatar>
  </span>`;

export const Sizes: Story = {
  render: () => frame([
    stateCard("72 px", "Meu perfil", pair(72)), stateCard("36 px", "Menu superior", pair(36)),
    stateCard("32 px", "Listas", pair(32)), stateCard("24 px", "Compacto", pair(24)),
  ]),
};

const menuHeader = (title: string, open: boolean) => html`
  <figure data-state=${title} style="margin:0;">
    <figcaption><strong>${title}</strong></figcaption>
    <div style="min-height:${open ? "14rem" : "auto"};">
      <genova-app-header user-name="Admin Demo" user-avatar-src=${SAMPLE_PHOTO}
        .userMenuOpen=${open} .userMenuItems=${[{ id: "logout", label: "Sair", icon: "logout" }]}>
      </genova-app-header>
    </div>
  </figure>`;

export const TopMenu: Story = {
  render: () => frame(html`<div style="display:grid;gap:1.5rem;width:100%;">
    ${menuHeader("Normal", false)}
    ${menuHeader("Mouse em cima (passe o mouse no avatar)", false)}
    ${menuHeader("Menu aberto", true)}
  </div>`),
};
