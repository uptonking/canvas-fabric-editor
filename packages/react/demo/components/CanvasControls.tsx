import { useState } from 'react';
import { useEditorContext } from '@kuaitu/react';

export function ZoomControls() {
  const { zoom } = useEditorContext();

  return (
    <div className="zoom-controls">
      <button className="btn btn-icon btn-sm" onClick={zoom.zoomOut} title="Zoom Out">
        −
      </button>
      <button className="btn btn-sm" onClick={zoom.zoomTo100} title="100%">
        100%
      </button>
      <button className="btn btn-sm" onClick={zoom.zoomToFit} title="Fit">
        Fit
      </button>
      <button className="btn btn-icon btn-sm" onClick={zoom.zoomIn} title="Zoom In">
        +
      </button>
    </div>
  );
}

export function DragModeToggle() {
  const { editor } = useEditorContext();
  const [dragMode, setDragMode] = useState(false);

  const toggle = () => {
    if (dragMode) editor?.endDring?.();
    else editor?.startDring?.();
    setDragMode(!dragMode);
  };

  return (
    <button
      className={`drag-mode-btn ${dragMode ? 'active' : ''}`}
      onClick={toggle}
      title="Pan Mode (Space)"
    >
      ✋ {dragMode ? 'Drag' : 'Select'}
    </button>
  );
}
