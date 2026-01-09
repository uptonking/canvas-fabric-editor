import { useState, useEffect, useCallback } from 'react';
import EventType from '@kuaitu/core/eventType';
import type { IEditor } from '@kuaitu/core';

const { SelectEvent, SelectMode } = EventType;

export interface SelectionState {
  mode: (typeof SelectMode)[keyof typeof SelectMode];
  selectedType: string;
  selectedId: string;
  selectedIds: string[];
  activeObjects: fabric.Object[];
}

export function useSelection(editor: IEditor | null) {
  const [state, setState] = useState<SelectionState>({
    mode: SelectMode.EMPTY,
    selectedType: '',
    selectedId: '',
    selectedIds: [],
    activeObjects: [],
  });

  const selectOne = useCallback((objects: fabric.Object[]) => {
    const obj = objects[0];
    if (!obj) return;
    setState({
      mode: SelectMode.ONE,
      selectedType: obj.type || '',
      selectedId: obj.id || '',
      selectedIds: objects.map((o) => o.id || ''),
      activeObjects: objects,
    });
  }, []);

  const selectMulti = useCallback((objects: fabric.Object[]) => {
    setState({
      mode: SelectMode.MULTI,
      selectedType: '',
      selectedId: '',
      selectedIds: objects.map((o) => o.id || ''),
      activeObjects: objects,
    });
  }, []);

  const selectCancel = useCallback(() => {
    setState({
      mode: SelectMode.EMPTY,
      selectedType: '',
      selectedId: '',
      selectedIds: [],
      activeObjects: [],
    });
  }, []);

  useEffect(() => {
    if (!editor) return;
    editor.on(SelectEvent.ONE, selectOne);
    editor.on(SelectEvent.MULTI, selectMulti);
    editor.on(SelectEvent.CANCEL, selectCancel);
    return () => {
      editor.off(SelectEvent.ONE, selectOne);
      editor.off(SelectEvent.MULTI, selectMulti);
      editor.off(SelectEvent.CANCEL, selectCancel);
    };
  }, [editor, selectOne, selectMulti, selectCancel]);

  return state;
}
