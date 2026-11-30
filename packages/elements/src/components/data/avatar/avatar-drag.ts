export const isFileDrag = (e: DragEvent): boolean =>
  Array.from(e.dataTransfer?.types ?? []).includes('Files');

/** `dragleave` also fires when moving onto a child; only a real exit counts. */
export function isLeaving(e: DragEvent): boolean {
  const next = e.relatedTarget as Node | null;
  return !next || !(e.currentTarget as Node).contains(next);
}

export interface AvatarDragTarget {
  isBusy: () => boolean;
  setDragging: (dragging: boolean) => void;
  onFiles: (files: File[]) => void;
}

export function avatarDragHandlers(target: AvatarDragTarget) {
  return {
    onDragOver: (e: DragEvent) => {
      if (!isFileDrag(e)) return;
      // Prevented even when busy, so the browser never navigates to the dropped file.
      e.preventDefault();
      if (target.isBusy()) {
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
        return;
      }
      target.setDragging(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (isLeaving(e)) target.setDragging(false);
    },
    onDrop: (e: DragEvent) => {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      target.setDragging(false);
      if (!target.isBusy()) target.onFiles(Array.from(e.dataTransfer?.files ?? []));
    },
  };
}
