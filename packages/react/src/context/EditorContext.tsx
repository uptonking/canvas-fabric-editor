import { createContext, useContext, ReactNode, useMemo } from 'react';
import { fabric } from 'fabric';
import type { IEditor } from '@kuaitu/core';
import { useEditor, UseEditorOptions } from '../hooks/useEditor';
import { useSelection, SelectionState } from '../hooks/useSelection';
import { useHistory, HistoryState } from '../hooks/useHistory';
import { useZoom } from '../hooks/useZoom';

interface EditorContextValue {
  editor: IEditor | null;
  fabric: typeof fabric;
  isReady: boolean;
  selection: SelectionState;
  history: HistoryState & { undo: () => void; redo: () => void };
  zoom: ReturnType<typeof useZoom>;
  init: (canvas: fabric.Canvas) => IEditor;
}

const EditorContext = createContext<EditorContextValue | null>(null);

export interface EditorProviderProps {
  children: ReactNode;
  options?: UseEditorOptions;
}

export function EditorProvider({ children, options }: EditorProviderProps) {
  const { editor, isReady, init } = useEditor(options);
  const selection = useSelection(editor);
  const history = useHistory(editor);
  const zoom = useZoom(editor);

  const value: EditorContextValue = useMemo(
    () => ({
      editor,
      fabric,
      isReady,
      selection,
      history,
      zoom,
      init,
    }),
    [editor, isReady, selection, history, zoom, init]
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditorContext() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditorContext must be used within EditorProvider');
  return ctx;
}
