// Components
export { ImageEditor } from './components/ImageEditor';
export type { ImageEditorProps, ImageEditorRef } from './components/ImageEditor';
export { Canvas } from './components/Canvas';
export type { CanvasProps } from './components/Canvas';

// Context
export { EditorProvider, useEditorContext } from './context/EditorContext';
export type { EditorProviderProps } from './context/EditorContext';

// Hooks
export { useEditor } from './hooks/useEditor';
export type { UseEditorOptions } from './hooks/useEditor';
export { useSelection } from './hooks/useSelection';
export type { SelectionState } from './hooks/useSelection';
export { useHistory } from './hooks/useHistory';
export type { HistoryState } from './hooks/useHistory';
export { useZoom } from './hooks/useZoom';

// Re-export types from core
export type { IEditor, IPluginTempl } from '@kuaitu/core';
