import { forwardRef, useImperativeHandle, useEffect } from 'react';
import type { IEditor } from '@kuaitu/core';
import { EditorProvider, useEditorContext } from '../context/EditorContext';
import { Canvas } from './Canvas';
import { UseEditorOptions } from '../hooks/useEditor';

export interface ImageEditorProps {
  width?: number;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
  options?: UseEditorOptions;
  onReady?: (editor: IEditor) => void;
  children?: React.ReactNode;
}

export interface ImageEditorRef {
  editor: IEditor | null;
}

function EditorContent({
  width = 800,
  height = 600,
  className,
  style,
  onReady,
  children,
}: Omit<ImageEditorProps, 'options'>) {
  const { editor, isReady } = useEditorContext();

  useEffect(() => {
    if (isReady && editor) {
      editor.setSize?.(width, height);
      onReady?.(editor);
    }
  }, [isReady, editor, width, height, onReady]);

  return (
    <div
      className={className}
      style={{ position: 'relative', background: '#f1f1f1', overflow: 'hidden', ...style }}
    >
      <Canvas />
      {children}
    </div>
  );
}

export const ImageEditor = forwardRef<ImageEditorRef, ImageEditorProps>(
  ({ options, ...props }, ref) => {
    return (
      <EditorProvider options={options}>
        <EditorInner ref={ref} {...props} />
      </EditorProvider>
    );
  }
);

const EditorInner = forwardRef<ImageEditorRef, Omit<ImageEditorProps, 'options'>>((props, ref) => {
  const { editor } = useEditorContext();
  useImperativeHandle(ref, () => ({ editor }), [editor]);
  return <EditorContent {...props} />;
});

ImageEditor.displayName = 'ImageEditor';
EditorInner.displayName = 'EditorInner';
