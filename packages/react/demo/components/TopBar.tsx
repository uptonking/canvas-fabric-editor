import { useState } from 'react';
import { useEditorContext } from '@kuaitu/react';

export function TopBar() {
  const { editor, history, zoom } = useEditorContext();
  const [dragMode, setDragMode] = useState(false);
  const [rulerEnabled, setRulerEnabled] = useState(true);
  const [showWatermark, setShowWatermark] = useState(false);
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [newSize, setNewSize] = useState({ width: 800, height: 600 });
  const [watermark, setWatermark] = useState({
    text: 'Watermark',
    fontSize: 20,
    color: '#cccccc',
    position: 'full',
  });

  const handleImportJson = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      editor?.loadJSON?.(text, () => editor?.auto?.());
    };
    input.click();
  };

  const handleImportImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => editor?.addBaseType?.({ type: 'image', src: reader.result as string });
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleImportSvg = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.svg';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      editor?.addBaseType?.({ type: 'svg', svg: text });
    };
    input.click();
  };

  const handleInsertSvgString = () => {
    const svg = prompt('Paste SVG code:');
    if (svg) editor?.addBaseType?.({ type: 'svg', svg });
  };

  const toggleDragMode = () => {
    if (dragMode) editor?.endDring?.();
    else editor?.startDring?.();
    setDragMode(!dragMode);
  };

  const toggleRuler = () => {
    if (rulerEnabled) editor?.rulerDisable?.();
    else editor?.rulerEnable?.();
    setRulerEnabled(!rulerEnabled);
  };

  const applyWatermark = () => {
    editor?.drawWaterMark?.({
      text: watermark.text,
      fontSize: watermark.fontSize,
      color: watermark.color,
      position: watermark.position,
    });
    setShowWatermark(false);
  };

  const clearWatermark = () => {
    editor?.clearWaterMMatk?.();
    setShowWatermark(false);
  };

  const createNewDesign = () => {
    editor?.clear?.();
    editor?.setSize?.(newSize.width, newSize.height);
    setShowSizeModal(false);
  };

  const handlePreview = async () => {
    const url = await editor?.preview?.();
    if (url) {
      setPreviewUrl(url);
      setShowPreview(true);
    }
  };

  return (
    <>
      <header className="top-bar">
        <div className="top-bar-left">
          <span className="logo">⬡ React Editor</span>

          <div className="dropdown">
            <button className="btn">File ▾</button>
            <div className="dropdown-menu">
              <button className="dropdown-item" onClick={() => setShowSizeModal(true)}>
                📄 New Design
              </button>
              <button className="dropdown-item" onClick={handleImportJson}>
                📂 Open JSON
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-item" onClick={() => editor?.saveJson?.()}>
                💾 Save JSON
              </button>
              <button className="dropdown-item" onClick={() => editor?.saveImg?.()}>
                🖼 Export PNG
              </button>
              <button className="dropdown-item" onClick={() => editor?.saveSvg?.()}>
                📐 Export SVG
              </button>
              <button className="dropdown-item" onClick={() => editor?.clipboard?.()}>
                📋 Copy to Clipboard
              </button>
            </div>
          </div>

          <div className="dropdown">
            <button className="btn">Insert ▾</button>
            <div className="dropdown-menu">
              <button className="dropdown-item" onClick={handleImportImage}>
                🖼 Image
              </button>
              <button className="dropdown-item" onClick={handleImportSvg}>
                📐 SVG File
              </button>
              <button className="dropdown-item" onClick={handleInsertSvgString}>
                ✏️ SVG Code
              </button>
            </div>
          </div>

          <button className="btn" onClick={handlePreview}>
            👁 Preview
          </button>

          <div className="dropdown">
            <button className="btn" onClick={() => setShowWatermark(!showWatermark)}>
              💧 Watermark
            </button>
            {showWatermark && (
              <div className="dropdown-menu show" style={{ padding: 12, width: 220 }}>
                <div style={{ marginBottom: 8 }}>
                  <label className="input-label">Text</label>
                  <input
                    type="text"
                    value={watermark.text}
                    onChange={(e) => setWatermark((w) => ({ ...w, text: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <label className="input-label">Size</label>
                    <input
                      type="number"
                      value={watermark.fontSize}
                      onChange={(e) => setWatermark((w) => ({ ...w, fontSize: +e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="input-label">Color</label>
                    <input
                      type="color"
                      value={watermark.color}
                      onChange={(e) => setWatermark((w) => ({ ...w, color: e.target.value }))}
                      style={{ width: '100%', height: 28, border: 'none' }}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <label className="input-label">Position</label>
                  <select
                    value={watermark.position}
                    onChange={(e) => setWatermark((w) => ({ ...w, position: e.target.value }))}
                    className="input-field"
                  >
                    <option value="full">Full (Tiled)</option>
                    <option value="lt">Top Left</option>
                    <option value="rt">Top Right</option>
                    <option value="lb">Bottom Left</option>
                    <option value="rb">Bottom Right</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={applyWatermark}
                  >
                    Apply
                  </button>
                  <button className="btn btn-sm" style={{ flex: 1 }} onClick={clearWatermark}>
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            className="btn btn-danger"
            onClick={() => {
              if (confirm('Clear canvas?')) editor?.clear?.();
            }}
          >
            🗑 Clear
          </button>
        </div>

        <div className="top-bar-right">
          <button
            className="btn btn-icon"
            onClick={history.undo}
            disabled={!history.canUndo}
            title="Undo"
          >
            ↩
          </button>
          <button
            className="btn btn-icon"
            onClick={history.redo}
            disabled={!history.canRedo}
            title="Redo"
          >
            ↪
          </button>
          <div className="divider" />
          <button
            className={`btn btn-icon ${dragMode ? 'btn-primary' : ''}`}
            onClick={toggleDragMode}
            title="Pan Mode"
          >
            ✋
          </button>
          <button
            className={`btn btn-icon ${rulerEnabled ? 'btn-primary' : ''}`}
            onClick={toggleRuler}
            title="Ruler"
          >
            📏
          </button>
          <div className="divider" />
          <button className="btn btn-icon" onClick={zoom.zoomOut} title="Zoom Out">
            −
          </button>
          <button className="btn btn-sm" onClick={zoom.zoomToFit} title="Fit">
            Fit
          </button>
          <button className="btn btn-sm" onClick={zoom.zoomTo100} title="100%">
            100%
          </button>
          <button className="btn btn-icon" onClick={zoom.zoomIn} title="Zoom In">
            +
          </button>
        </div>
      </header>

      {/* New Design Modal */}
      {showSizeModal && (
        <div className="modal-overlay" onClick={() => setShowSizeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">New Design</div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <label className="input-label">Width</label>
                  <input
                    type="number"
                    value={newSize.width}
                    onChange={(e) => setNewSize((s) => ({ ...s, width: +e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="input-label">Height</label>
                  <input
                    type="number"
                    value={newSize.height}
                    onChange={(e) => setNewSize((s) => ({ ...s, height: +e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[
                  { n: 'Instagram', w: 1080, h: 1080 },
                  { n: 'Story', w: 1080, h: 1920 },
                  { n: 'Facebook', w: 1200, h: 630 },
                  { n: 'YouTube', w: 1280, h: 720 },
                  { n: 'A4', w: 595, h: 842 },
                ].map((p) => (
                  <button
                    key={p.n}
                    className="btn btn-sm"
                    onClick={() => setNewSize({ width: p.w, height: p.h })}
                  >
                    {p.n}
                  </button>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowSizeModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={createNewDesign}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">Preview</div>
            <div className="modal-body" style={{ textAlign: 'center', background: '#f5f5f5' }}>
              <img src={previewUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '60vh' }} />
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowPreview(false)}>
                Close
              </button>
              <a href={previewUrl} download="design.png" className="btn btn-primary">
                Download
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
