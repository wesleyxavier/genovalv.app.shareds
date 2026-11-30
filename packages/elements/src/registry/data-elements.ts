import { GenovaAvatarElement } from '../components/data/avatar/genova-avatar';
import { GenovaBadgeElement } from '../components/data/genova-badge';
import { GenovaListElement } from '../components/data/genova-list';
import { GenovaStatsElement } from '../components/data/genova-stats';
import { GenovaTableElement } from '../components/data/table/genova-table';
import { GenovaTagElement } from '../components/data/genova-tag';
import { GenovaListToolbarElement } from '../components/data/genova-list-toolbar';
import { GenovaPaginationElement } from '../components/data/genova-pagination';
import { GenovaFileDropzoneElement } from '../components/forms/genova-file-dropzone';
import { GenovaImageCropperElement } from '../components/media/genova-image-cropper';
import type { ElementEntry } from './element-entry';

export {
  GenovaAvatarElement, GenovaBadgeElement, GenovaListElement, GenovaStatsElement,
  GenovaTableElement, GenovaTagElement,
  GenovaListToolbarElement, GenovaPaginationElement, GenovaFileDropzoneElement,
  GenovaImageCropperElement,
};

export const DATA_ELEMENTS: ElementEntry[] = [
  ['genova-avatar', GenovaAvatarElement], ['genova-badge', GenovaBadgeElement],
  ['genova-list', GenovaListElement], ['genova-stats', GenovaStatsElement],
  ['genova-table', GenovaTableElement], ['genova-tag', GenovaTagElement],
  ['genova-list-toolbar', GenovaListToolbarElement], ['genova-pagination', GenovaPaginationElement],
  ['genova-file-dropzone', GenovaFileDropzoneElement],
  ['genova-image-cropper', GenovaImageCropperElement],
];
