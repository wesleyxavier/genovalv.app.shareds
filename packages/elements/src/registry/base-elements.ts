import { GenovaActionButtonElement } from '../components/genova-action-button';
import { GenovaAlertBannerElement } from '../components/genova-alert-banner';
import { GenovaAuthCardElement } from '../components/genova-auth-card';
import { GenovaAuthShellElement } from '../components/genova-auth-shell';
import { GenovaCheckboxElement } from '../components/genova-checkbox';
import { GenovaFooterElement } from '../components/genova-footer';
import { GenovaHeaderElement } from '../components/genova-header';
import { GenovaInputElement } from '../components/genova-input';
import { GenovaLocaleSelectorElement } from '../components/genova-locale-selector';
import { GenovaMfaSelectorElement } from '../components/genova-mfa-selector';
import { GenovaBoxElement } from '../components/primitives/genova-box';
import { GenovaPseudoBoxElement } from '../components/primitives/genova-pseudo-box';
import { GenovaControlBoxElement } from '../components/primitives/genova-control-box';
import { GenovaDividerElement } from '../components/primitives/genova-divider';
import { GenovaHeadingElement } from '../components/primitives/genova-heading';
import { GenovaIconElement } from '../components/primitives/genova-icon';
import { GenovaImageElement } from '../components/primitives/genova-image';
import type { ElementEntry } from './element-entry';

export {
  GenovaActionButtonElement, GenovaAlertBannerElement, GenovaAuthCardElement, GenovaAuthShellElement,
  GenovaCheckboxElement, GenovaFooterElement, GenovaHeaderElement, GenovaInputElement,
  GenovaLocaleSelectorElement, GenovaMfaSelectorElement,
  GenovaBoxElement, GenovaPseudoBoxElement, GenovaControlBoxElement, GenovaDividerElement,
  GenovaHeadingElement, GenovaIconElement, GenovaImageElement,
};

export const BASE_ELEMENTS: ElementEntry[] = [
  ['genova-header', GenovaHeaderElement], ['genova-footer', GenovaFooterElement],
  ['genova-auth-card', GenovaAuthCardElement], ['genova-auth-shell', GenovaAuthShellElement],
  ['genova-action-button', GenovaActionButtonElement], ['genova-alert-banner', GenovaAlertBannerElement],
  ['genova-mfa-selector', GenovaMfaSelectorElement], ['genova-locale-selector', GenovaLocaleSelectorElement],
  ['genova-input', GenovaInputElement], ['genova-checkbox', GenovaCheckboxElement],
  ['genova-box', GenovaBoxElement], ['genova-pseudo-box', GenovaPseudoBoxElement],
  ['genova-control-box', GenovaControlBoxElement], ['genova-divider', GenovaDividerElement],
  ['genova-heading', GenovaHeadingElement], ['genova-icon', GenovaIconElement],
  ['genova-image', GenovaImageElement],
];
