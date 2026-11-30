import { GenovaBreadcrumbElement } from '../components/navigation/genova-breadcrumb';
import { GenovaTabsElement } from '../components/navigation/genova-tabs';
import { GenovaMenuElement } from '../components/navigation/genova-menu';
import { GenovaAccordionElement } from '../components/navigation/genova-accordion';
import { GenovaCollapseElement } from '../components/navigation/genova-collapse';
import { GenovaAppHeaderElement } from '../components/navigation/app-header/genova-app-header';
import { GenovaAlertElement } from '../components/feedback/genova-alert';
import { GenovaCircularProgressElement } from '../components/feedback/genova-circular-progress';
import { GenovaProgressElement } from '../components/feedback/genova-progress';
import { GenovaSkeletonElement } from '../components/feedback/genova-skeleton';
import { GenovaSpinnerElement } from '../components/feedback/genova-spinner';
import { GenovaLoadingStateElement } from '../components/feedback/genova-loading-state';
import { GenovaToastElement } from '../components/feedback/genova-toast';
import { GenovaAlertDialogElement } from '../components/overlays/genova-alert-dialog';
import { GenovaDrawerElement } from '../components/overlays/genova-drawer';
import { GenovaModalElement } from '../components/overlays/genova-modal';
import { GenovaTooltipElement } from '../components/overlays/genova-tooltip';
import type { ElementEntry } from './element-entry';

export {
  GenovaBreadcrumbElement, GenovaTabsElement, GenovaMenuElement, GenovaAccordionElement,
  GenovaCollapseElement, GenovaAppHeaderElement,
  GenovaAlertElement, GenovaCircularProgressElement, GenovaProgressElement, GenovaSkeletonElement,
  GenovaSpinnerElement, GenovaLoadingStateElement, GenovaToastElement,
  GenovaAlertDialogElement, GenovaDrawerElement, GenovaModalElement, GenovaTooltipElement,
};

export const NAVIGATION_ELEMENTS: ElementEntry[] = [
  ['genova-breadcrumb', GenovaBreadcrumbElement], ['genova-tabs', GenovaTabsElement],
  ['genova-menu', GenovaMenuElement], ['genova-accordion', GenovaAccordionElement],
  ['genova-collapse', GenovaCollapseElement], ['genova-app-header', GenovaAppHeaderElement],
  ['genova-alert', GenovaAlertElement], ['genova-circular-progress', GenovaCircularProgressElement],
  ['genova-progress', GenovaProgressElement], ['genova-skeleton', GenovaSkeletonElement],
  ['genova-spinner', GenovaSpinnerElement], ['genova-loading-state', GenovaLoadingStateElement],
  ['genova-toast', GenovaToastElement],
  ['genova-alert-dialog', GenovaAlertDialogElement], ['genova-drawer', GenovaDrawerElement],
  ['genova-modal', GenovaModalElement], ['genova-tooltip', GenovaTooltipElement],
];
