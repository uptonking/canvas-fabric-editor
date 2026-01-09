import { useCallback } from 'react';
import type { IEditor } from '@kuaitu/core';

export function useZoom(editor: IEditor | null) {
  const zoomIn = useCallback(() => editor?.big?.(), [editor]);
  const zoomOut = useCallback(() => editor?.small?.(), [editor]);
  const zoomToFit = useCallback(() => editor?.auto?.(), [editor]);
  const zoomTo100 = useCallback(() => editor?.one?.(), [editor]);

  return { zoomIn, zoomOut, zoomToFit, zoomTo100 };
}
