import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { fabric } from 'fabric';
// Import Editor directly to avoid FlipPlugin's @/language dependency
import Editor from '@kuaitu/core/Editor';
import type { IEditor } from '@kuaitu/core';
import DringPlugin from '@kuaitu/core/plugin/DringPlugin';
import AlignGuidLinePlugin from '@kuaitu/core/plugin/AlignGuidLinePlugin';
import ControlsPlugin from '@kuaitu/core/plugin/ControlsPlugin';
import CenterAlignPlugin from '@kuaitu/core/plugin/CenterAlignPlugin';
import LayerPlugin from '@kuaitu/core/plugin/LayerPlugin';
import CopyPlugin from '@kuaitu/core/plugin/CopyPlugin';
import MoveHotKeyPlugin from '@kuaitu/core/plugin/MoveHotKeyPlugin';
import DeleteHotKeyPlugin from '@kuaitu/core/plugin/DeleteHotKeyPlugin';
import GroupPlugin from '@kuaitu/core/plugin/GroupPlugin';
import DrawLinePlugin from '@kuaitu/core/plugin/DrawLinePlugin';
import GroupTextEditorPlugin from '@kuaitu/core/plugin/GroupTextEditorPlugin';
import GroupAlignPlugin from '@kuaitu/core/plugin/GroupAlignPlugin';
import WorkspacePlugin from '@kuaitu/core/plugin/WorkspacePlugin';
import HistoryPlugin from '@kuaitu/core/plugin/HistoryPlugin';
import RulerPlugin from '@kuaitu/core/plugin/RulerPlugin';
import PolygonModifyPlugin from '@kuaitu/core/plugin/PolygonModifyPlugin';
import DrawPolygonPlugin from '@kuaitu/core/plugin/DrawPolygonPlugin';
import FreeDrawPlugin from '@kuaitu/core/plugin/FreeDrawPlugin';
import PathTextPlugin from '@kuaitu/core/plugin/PathTextPlugin';
import SimpleClipImagePlugin from '@kuaitu/core/plugin/SimpleClipImagePlugin';
import BarCodePlugin from '@kuaitu/core/plugin/BarCodePlugin';
import QrCodePlugin from '@kuaitu/core/plugin/QrCodePlugin';
import ImageStroke from '@kuaitu/core/plugin/ImageStroke';
import ResizePlugin from '@kuaitu/core/plugin/ResizePlugin';
import LockPlugin from '@kuaitu/core/plugin/LockPlugin';
import AddBaseTypePlugin from '@kuaitu/core/plugin/AddBaseTypePlugin';
import MaskPlugin from '@kuaitu/core/plugin/MaskPlugin';
import WaterMarkPlugin from '@kuaitu/core/plugin/WaterMarkPlugin';

export interface UseEditorOptions {
  plugins?: Array<new (...args: unknown[]) => unknown>;
  pluginOptions?: Record<string, unknown>;
}

const DEFAULT_PLUGINS = [
  DringPlugin,
  PolygonModifyPlugin,
  AlignGuidLinePlugin,
  ControlsPlugin,
  CenterAlignPlugin,
  LayerPlugin,
  CopyPlugin,
  MoveHotKeyPlugin,
  DeleteHotKeyPlugin,
  GroupPlugin,
  DrawLinePlugin,
  GroupTextEditorPlugin,
  GroupAlignPlugin,
  WorkspacePlugin,
  HistoryPlugin,
  RulerPlugin,
  DrawPolygonPlugin,
  FreeDrawPlugin,
  PathTextPlugin,
  SimpleClipImagePlugin,
  BarCodePlugin,
  QrCodePlugin,
  ImageStroke,
  ResizePlugin,
  LockPlugin,
  AddBaseTypePlugin,
  MaskPlugin,
  WaterMarkPlugin,
];

export function useEditor(options: UseEditorOptions = {}) {
  const editorRef = useRef<IEditor | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Memoize plugins and pluginOptions to prevent unnecessary re-renders
  const plugins = useMemo(() => options.plugins || DEFAULT_PLUGINS, [options.plugins]);
  const pluginOptions = useMemo(() => options.pluginOptions, [options.pluginOptions]);

  const init = useCallback(
    (canvas: fabric.Canvas) => {
      if (editorRef.current) return editorRef.current;

      const editor = new Editor() as IEditor;
      editor.init(canvas);

      plugins.forEach((Plugin) => {
        const pluginName = (Plugin as { pluginName?: string }).pluginName;
        const pluginOpts = pluginName ? pluginOptions?.[pluginName] : undefined;
        editor.use(Plugin, pluginOpts);
      });

      editorRef.current = editor;
      setIsReady(true);
      return editor;
    },
    [plugins, pluginOptions]
  );

  const destroy = useCallback(() => {
    editorRef.current?.destory();
    editorRef.current = null;
    setIsReady(false);
  }, []);

  useEffect(() => {
    return () => destroy();
  }, [destroy]);

  return { editor: editorRef.current, isReady, init, destroy };
}
