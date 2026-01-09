import { useState, useEffect, useCallback } from 'react';
import type { IEditor } from '@kuaitu/core';

export interface HistoryState {
  canUndo: boolean;
  canRedo: boolean;
}

export function useHistory(editor: IEditor | null) {
  const [state, setState] = useState<HistoryState>({ canUndo: false, canRedo: false });

  useEffect(() => {
    if (!editor) return;
    const handler = (undoCount: number, redoCount: number) => {
      setState({ canUndo: undoCount > 0, canRedo: redoCount > 0 });
    };
    editor.on('historyUpdate', handler);
    return () => {
      editor.off('historyUpdate', handler);
    };
  }, [editor]);

  const undo = useCallback(() => editor?.undo?.(), [editor]);
  const redo = useCallback(() => editor?.redo?.(), [editor]);

  return { ...state, undo, redo };
}
