import { useState, useEffect } from 'react';
import { useEditorContext } from '@kuaitu/react';

interface LayerItem {
  id: string;
  type: string;
  name: string;
  visible: boolean;
  locked: boolean;
}

const TYPE_ICONS: Record<string, string> = {
  'i-text': 'T',
  textbox: '¶',
  rect: '▢',
  circle: '○',
  triangle: '△',
  image: '🖼',
  group: '📁',
  path: '✎',
  line: '/',
  polygon: '⬡',
};

export function LayersPanel() {
  const { editor, isReady, selection } = useEditorContext();
  const [layers, setLayers] = useState<LayerItem[]>([]);

  const refreshLayers = () => {
    if (!editor?.fabricCanvas) return;
    const objects = editor.fabricCanvas
      .getObjects()
      .filter((obj: fabric.Object) => obj.id !== 'workspace');
    const items: LayerItem[] = objects
      .map((obj: fabric.Object) => ({
        id: obj.id || '',
        type: obj.type || 'object',
        name: obj.name || obj.type || 'Object',
        visible: obj.visible !== false,
        locked: obj.lockMovementX && obj.lockMovementY,
      }))
      .reverse();
    setLayers(items);
  };

  useEffect(() => {
    if (!editor?.fabricCanvas) return;
    refreshLayers();
    const canvas = editor.fabricCanvas;
    canvas.on('object:added', refreshLayers);
    canvas.on('object:removed', refreshLayers);
    canvas.on('object:modified', refreshLayers);
    editor.on('loadJson', refreshLayers);
    return () => {
      canvas.off('object:added', refreshLayers);
      canvas.off('object:removed', refreshLayers);
      canvas.off('object:modified', refreshLayers);
      editor.off('loadJson', refreshLayers);
    };
  }, [editor, isReady]);

  const selectLayer = (id: string) => {
    if (!editor?.fabricCanvas) return;
    const obj = editor.fabricCanvas.getObjects().find((o: fabric.Object) => o.id === id);
    if (obj) {
      editor.fabricCanvas.setActiveObject(obj);
      editor.fabricCanvas.renderAll();
    }
  };

  const toggleVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editor?.fabricCanvas) return;
    const obj = editor.fabricCanvas.getObjects().find((o: fabric.Object) => o.id === id);
    if (obj) {
      obj.set('visible', !obj.visible);
      editor.fabricCanvas.renderAll();
      refreshLayers();
    }
  };

  const toggleLock = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editor?.fabricCanvas) return;
    const obj = editor.fabricCanvas.getObjects().find((o: fabric.Object) => o.id === id);
    if (obj) {
      const isLocked = obj.lockMovementX && obj.lockMovementY;
      obj.set({
        lockMovementX: !isLocked,
        lockMovementY: !isLocked,
        lockRotation: !isLocked,
        lockScalingX: !isLocked,
        lockScalingY: !isLocked,
        hasControls: isLocked,
        selectable: isLocked,
      });
      editor.fabricCanvas.renderAll();
      refreshLayers();
    }
  };

  const deleteLayer = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editor?.fabricCanvas) return;
    const obj = editor.fabricCanvas.getObjects().find((o: fabric.Object) => o.id === id);
    if (obj) {
      editor.fabricCanvas.remove(obj);
      editor.fabricCanvas.renderAll();
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{ padding: '8px 12px', borderBottom: '1px solid #eef2f8', display: 'flex', gap: 4 }}
      >
        <button className="btn btn-sm" onClick={() => editor?.toFront?.()} title="To Front">
          ⬆⬆
        </button>
        <button className="btn btn-sm" onClick={() => editor?.up?.()} title="Move Up">
          ⬆
        </button>
        <button className="btn btn-sm" onClick={() => editor?.down?.()} title="Move Down">
          ⬇
        </button>
        <button className="btn btn-sm" onClick={() => editor?.toBack?.()} title="To Back">
          ⬇⬇
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
        {layers.length === 0 ? (
          <div style={{ padding: 20, textAlign: 'center', color: '#999', fontSize: 13 }}>
            No layers
          </div>
        ) : (
          layers.map((layer) => (
            <div
              key={layer.id}
              onClick={() => selectLayer(layer.id)}
              className={`layer-item ${selection.selectedIds.includes(layer.id) ? 'active' : ''}`}
            >
              <span style={{ width: 20, textAlign: 'center' }}>
                {TYPE_ICONS[layer.type] || '•'}
              </span>
              <span
                style={{
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {layer.name}
              </span>
              <button
                onClick={(e) => toggleLock(layer.id, e)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  opacity: layer.locked ? 1 : 0.4,
                  fontSize: 12,
                }}
                title={layer.locked ? 'Unlock' : 'Lock'}
              >
                {layer.locked ? '🔒' : '🔓'}
              </button>
              <button
                onClick={(e) => toggleVisibility(layer.id, e)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  opacity: layer.visible ? 1 : 0.4,
                  fontSize: 12,
                }}
                title={layer.visible ? 'Hide' : 'Show'}
              >
                👁
              </button>
              <button
                onClick={(e) => deleteLayer(layer.id, e)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#e74c3c',
                  fontSize: 12,
                }}
                title="Delete"
              >
                🗑
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
