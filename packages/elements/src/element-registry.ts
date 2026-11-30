import { registerCustomElement } from './register';
import { BASE_ELEMENTS } from './registry/base-elements';
import { DATA_ELEMENTS } from './registry/data-elements';
import type { ElementEntry } from './registry/element-entry';
import { FORM_ELEMENTS } from './registry/form-elements';
import { NAVIGATION_ELEMENTS } from './registry/navigation-elements';

const ELEMENTS: ElementEntry[] = [
  ...BASE_ELEMENTS,
  ...FORM_ELEMENTS,
  ...NAVIGATION_ELEMENTS,
  ...DATA_ELEMENTS,
];

export function registerGenovaElements(): void {
  for (const [tag, ctor] of ELEMENTS) {
    registerCustomElement(tag, ctor);
  }
}
