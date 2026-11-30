import { GenovaButtonElement } from '../components/actions/genova-button';
import { GenovaButtonGroupElement } from '../components/actions/genova-button-group';
import { GenovaCloseButtonElement } from '../components/actions/genova-close-button';
import { GenovaIconButtonElement } from '../components/actions/genova-icon-button';
import { GenovaLinkElement } from '../components/actions/genova-link';
import { GenovaInputGroupElement } from '../components/forms/genova-input-group';
import { GenovaNumberInputElement } from '../components/forms/genova-number-input';
import { GenovaTextareaElement } from '../components/forms/genova-textarea';
import { GenovaEditableElement } from '../components/forms/genova-editable';
import { GenovaFormControlElement } from '../components/forms/genova-form-control';
import { GenovaCheckboxGroupElement } from '../components/selection/genova-checkbox-group';
import { GenovaRadioElement } from '../components/selection/genova-radio';
import { GenovaRadioButtonGroupElement } from '../components/selection/genova-radio-button-group';
import { GenovaSelectElement } from '../components/selection/genova-select';
import { GenovaSwitchElement } from '../components/selection/genova-switch';
import { GenovaSliderElement } from '../components/selection/genova-slider';
import type { ElementEntry } from './element-entry';

export {
  GenovaButtonElement, GenovaButtonGroupElement, GenovaCloseButtonElement,
  GenovaIconButtonElement, GenovaLinkElement,
  GenovaInputGroupElement, GenovaNumberInputElement, GenovaTextareaElement,
  GenovaEditableElement, GenovaFormControlElement,
  GenovaCheckboxGroupElement, GenovaRadioElement, GenovaRadioButtonGroupElement,
  GenovaSelectElement, GenovaSwitchElement, GenovaSliderElement,
};

export const FORM_ELEMENTS: ElementEntry[] = [
  ['genova-button', GenovaButtonElement], ['genova-button-group', GenovaButtonGroupElement],
  ['genova-close-button', GenovaCloseButtonElement], ['genova-icon-button', GenovaIconButtonElement],
  ['genova-link', GenovaLinkElement],
  ['genova-input-group', GenovaInputGroupElement], ['genova-number-input', GenovaNumberInputElement],
  ['genova-textarea', GenovaTextareaElement], ['genova-editable', GenovaEditableElement],
  ['genova-form-control', GenovaFormControlElement],
  ['genova-checkbox-group', GenovaCheckboxGroupElement], ['genova-radio', GenovaRadioElement],
  ['genova-radio-button-group', GenovaRadioButtonGroupElement], ['genova-select', GenovaSelectElement],
  ['genova-switch', GenovaSwitchElement], ['genova-slider', GenovaSliderElement],
];
