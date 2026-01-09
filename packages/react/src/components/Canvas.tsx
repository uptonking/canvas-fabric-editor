import { useRef, useEffect } from 'react';
import { fabric } from 'fabric';
import { useEditorContext } from '../context/EditorContext';

export interface CanvasProps {
  className?: string;
}

export function Canvas({ className }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const hasInitialized = useRef(false);
  const { init } = useEditorContext();

  useEffect(() => {
    // Only initialize once
    if (hasInitialized.current || !canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      fireRightClick: true,
      stopContextMenu: true,
      controlsAboveOverlay: true,
      preserveObjectStacking: true,
    });

    fabricCanvasRef.current = canvas;
    hasInitialized.current = true;
    init(canvas);

    // Cleanup only on unmount
    return () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
      }
      hasInitialized.current = false;
    };
  }, []); // Only run on mount/unmount

  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <canvas ref={canvasRef} id="canvas" />
    </div>
  );
}
