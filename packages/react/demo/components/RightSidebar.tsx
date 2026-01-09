import { useState, useEffect } from 'react';
import { fabric } from 'fabric';
import { useEditorContext } from '@kuaitu/react';
import { IMAGE_FILTERS, CANVAS_SIZES } from '../data/templates';
import { ReplaceImageButton } from './ReplaceImageButton';
import { CropImageButton } from './CropImageButton';
import { ClipImageButton } from './ClipImageButton';

const PRESET_COLORS = [
  '#ffffff',
  '#000000',
  '#2d8cf0',
  '#19be6b',
  '#ff9900',
  '#ed4014',
  '#5F2B63',
  '#B23554',
  '#F27E56',
  '#FCE766',
  '#86DCCD',
  '#E7FDCB',
  '#FFDC84',
  '#F57677',
  '#5FC2C7',
  '#98DFE5',
  '#C2EFF3',
  '#DDFDFD',
  '#9EE9D3',
  '#2FC6C8',
  '#2D7A9D',
  '#48466d',
  '#61c0bf',
  '#bbded6',
];

export function RightSidebar() {
  const { editor, selection, isReady } = useEditorContext();
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [bgColor, setBgColor] = useState('#ffffff');
  const [objProps, setObjProps] = useState({
    left: 0,
    top: 0,
    angle: 0,
    opacity: 100,
    fill: '#000000',
    stroke: '',
    strokeWidth: 0,
  });
  const [textProps, setTextProps] = useState({
    fontSize: 24,
    fontWeight: 'normal',
    fontStyle: 'normal',
    textAlign: 'left',
    underline: false,
    linethrough: false,
    charSpacing: 0,
    lineHeight: 1.2,
  });
  const [shadow, setShadow] = useState({
    color: '#000000',
    blur: 10,
    offsetX: 5,
    offsetY: 5,
    enabled: false,
  });
  const [rounded, setRounded] = useState(0);
  const [activeFilter, setActiveFilter] = useState('none');

  useEffect(() => {
    if (!editor?.fabricCanvas) return;
    const workspace = editor.fabricCanvas
      .getObjects()
      .find((o: fabric.Object) => o.id === 'workspace');
    if (workspace) {
      setCanvasSize({ width: workspace.width || 800, height: workspace.height || 600 });
      setBgColor((workspace.fill as string) || '#ffffff');
    }
  }, [editor, isReady]);

  useEffect(() => {
    if (!editor?.fabricCanvas || selection.mode === '') return;
    const obj = editor.fabricCanvas.getActiveObject();
    if (!obj) return;
    setObjProps({
      left: Math.round(obj.left || 0),
      top: Math.round(obj.top || 0),
      angle: Math.round(obj.angle || 0),
      opacity: Math.round((obj.opacity || 1) * 100),
      fill: typeof obj.fill === 'string' ? obj.fill : '#000000',
      stroke: (obj.stroke as string) || '',
      strokeWidth: obj.strokeWidth || 0,
    });
    // Shadow
    if (obj.shadow) {
      const s = obj.shadow as fabric.Shadow;
      setShadow({
        color: s.color || '#000000',
        blur: s.blur || 10,
        offsetX: s.offsetX || 5,
        offsetY: s.offsetY || 5,
        enabled: true,
      });
    } else {
      setShadow({ color: '#000000', blur: 10, offsetX: 5, offsetY: 5, enabled: false });
    }
    // Rounded corners
    if (obj.type === 'rect') setRounded((obj as fabric.Rect).rx || 0);
    // Text props
    if (obj.type === 'i-text' || obj.type === 'textbox') {
      const t = obj as fabric.IText;
      setTextProps({
        fontSize: t.fontSize || 24,
        fontWeight: (t.fontWeight as string) || 'normal',
        fontStyle: t.fontStyle || 'normal',
        textAlign: t.textAlign || 'left',
        underline: t.underline || false,
        linethrough: t.linethrough || false,
        charSpacing: t.charSpacing || 0,
        lineHeight: t.lineHeight || 1.2,
      });
    }
  }, [editor, selection]);

  const updateCanvasSize = (w?: number, h?: number) => {
    const width = w ?? canvasSize.width;
    const height = h ?? canvasSize.height;
    setCanvasSize({ width, height });
    editor?.setSize?.(width, height);
  };

  const updateBgColor = (color: string) => {
    setBgColor(color);
    const workspace = editor?.fabricCanvas
      ?.getObjects()
      .find((o: fabric.Object) => o.id === 'workspace');
    if (workspace) {
      workspace.set('fill', color);
      editor?.fabricCanvas?.renderAll();
    }
  };

  const updateObjProp = (key: string, value: number | string) => {
    const obj = editor?.fabricCanvas?.getActiveObject();
    if (!obj) return;
    if (key === 'opacity') obj.set(key, (value as number) / 100);
    else obj.set(key as keyof fabric.Object, value);
    obj.setCoords();
    editor?.fabricCanvas?.renderAll();
    setObjProps((p) => ({ ...p, [key]: value }));
  };

  const updateTextProp = (key: string, value: string | number | boolean) => {
    const obj = editor?.fabricCanvas?.getActiveObject() as fabric.IText;
    if (!obj) return;
    obj.set(key as keyof fabric.IText, value);
    editor?.fabricCanvas?.renderAll();
    setTextProps((p) => ({ ...p, [key]: value }));
  };

  const updateShadow = (key: string, value: string | number | boolean) => {
    const obj = editor?.fabricCanvas?.getActiveObject();
    if (!obj) return;
    const newShadow = { ...shadow, [key]: value };
    setShadow(newShadow);
    if (key === 'enabled') {
      obj.set(
        'shadow',
        value
          ? new fabric.Shadow({
              color: newShadow.color,
              blur: newShadow.blur,
              offsetX: newShadow.offsetX,
              offsetY: newShadow.offsetY,
            })
          : null
      );
    } else if (shadow.enabled) {
      obj.set(
        'shadow',
        new fabric.Shadow({
          color: newShadow.color,
          blur: newShadow.blur,
          offsetX: newShadow.offsetX,
          offsetY: newShadow.offsetY,
        })
      );
    }
    editor?.fabricCanvas?.renderAll();
  };

  const updateRounded = (value: number) => {
    const obj = editor?.fabricCanvas?.getActiveObject() as fabric.Rect;
    if (!obj || obj.type !== 'rect') return;
    setRounded(value);
    obj.set({ rx: value, ry: value });
    editor?.fabricCanvas?.renderAll();
  };

  const applyFilter = (filterId: string) => {
    const obj = editor?.fabricCanvas?.getActiveObject() as fabric.Image;
    if (!obj || obj.type !== 'image') return;
    setActiveFilter(filterId);
    obj.filters = [];
    const filterDef = IMAGE_FILTERS.find((f) => f.id === filterId);
    if (filterDef?.filter) {
      const FilterClass = (fabric.Image.filters as any)[filterDef.filter.type];
      if (FilterClass) obj.filters.push(new FilterClass());
    }
    obj.applyFilters();
    editor?.fabricCanvas?.renderAll();
  };

  const handleDelete = () => {
    const obj = editor?.fabricCanvas?.getActiveObject();
    if (obj) {
      editor?.fabricCanvas?.remove(obj);
      editor?.fabricCanvas?.discardActiveObject();
      editor?.fabricCanvas?.renderAll();
    }
  };

  const centerH = () => editor?.centerH?.();
  const centerV = () => editor?.centerV?.();
  const center = () => {
    editor?.centerH?.();
    editor?.centerV?.();
  };

  // No selection - show canvas settings
  if (selection.mode === '') {
    return (
      <aside
        style={{
          width: 280,
          background: '#fff',
          borderLeft: '1px solid #eef2f8',
          overflowY: 'auto',
          height: '100%',
        }}
      >
        <div className="panel-section">
          <div className="panel-section-title">Canvas Size</div>
          <select
            onChange={(e) => {
              const size = CANVAS_SIZES.find((s) => s.name === e.target.value);
              if (size) updateCanvasSize(size.width, size.height);
            }}
            className="input-field"
            style={{ marginBottom: 8 }}
          >
            {CANVAS_SIZES.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name} ({s.width}×{s.height})
              </option>
            ))}
          </select>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="number"
              value={canvasSize.width}
              onChange={(e) => setCanvasSize((s) => ({ ...s, width: +e.target.value }))}
              className="input-field"
              style={{ width: 70 }}
            />
            <span style={{ color: '#999' }}>×</span>
            <input
              type="number"
              value={canvasSize.height}
              onChange={(e) => setCanvasSize((s) => ({ ...s, height: +e.target.value }))}
              className="input-field"
              style={{ width: 70 }}
            />
            <button onClick={() => updateCanvasSize()} className="btn btn-primary btn-sm">
              Set
            </button>
          </div>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">Background</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => updateBgColor(c)}
                className={`color-swatch ${bgColor === c ? 'active' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <input
            type="color"
            value={bgColor}
            onChange={(e) => updateBgColor(e.target.value)}
            style={{ width: '100%', height: 32, marginTop: 10, cursor: 'pointer', border: 'none' }}
          />
        </div>
      </aside>
    );
  }

  const isText = selection.selectedType === 'i-text' || selection.selectedType === 'textbox';
  const isImage = selection.selectedType === 'image';
  const isRect = selection.selectedType === 'rect';
  const isMultiple = selection.mode === 'multiple';

  return (
    <aside
      style={{
        width: 280,
        background: '#fff',
        borderLeft: '1px solid #eef2f8',
        overflowY: 'auto',
        height: '100%',
      }}
    >
      <div className="panel-section">
        <div className="panel-section-title">
          {isMultiple ? 'Multiple Selection' : selection.selectedType || 'Properties'}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          <button className="btn btn-icon" onClick={() => editor?.clone?.()} title="Clone">
            📋
          </button>
          <button
            className="btn btn-icon"
            onClick={handleDelete}
            title="Delete"
            style={{ color: '#e74c3c' }}
          >
            🗑
          </button>
          <button className="btn btn-icon" onClick={() => editor?.lock?.()} title="Lock">
            🔒
          </button>
          <button className="btn btn-icon" onClick={() => editor?.unLock?.()} title="Unlock">
            🔓
          </button>
          <button className="btn btn-icon" onClick={() => editor?.flip?.('X')} title="Flip X">
            ↔
          </button>
          <button className="btn btn-icon" onClick={() => editor?.flip?.('Y')} title="Flip Y">
            ↕
          </button>
          {isMultiple && (
            <>
              <button className="btn btn-icon" onClick={() => editor?.group?.()} title="Group">
                📁
              </button>
              <button className="btn btn-icon" onClick={() => editor?.unGroup?.()} title="Ungroup">
                📂
              </button>
            </>
          )}
        </div>
      </div>

      {/* Center Alignment */}
      <div className="panel-section">
        <div className="panel-section-title">Center Align</div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-sm" onClick={centerH} style={{ flex: 1 }}>
            ↔ Horizontal
          </button>
          <button className="btn btn-sm" onClick={centerV} style={{ flex: 1 }}>
            ↕ Vertical
          </button>
          <button className="btn btn-sm btn-primary" onClick={center}>
            ⊕
          </button>
        </div>
      </div>

      {isMultiple && (
        <div className="panel-section">
          <div className="panel-section-title">Alignment</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            <button className="btn btn-sm" onClick={() => editor?.left?.()} title="Align Left">
              ⬅
            </button>
            <button className="btn btn-sm" onClick={() => editor?.xcenter?.()} title="Center H">
              ⬌
            </button>
            <button className="btn btn-sm" onClick={() => editor?.right?.()} title="Align Right">
              ➡
            </button>
            <button
              className="btn btn-sm"
              onClick={() => editor?.xequation?.()}
              title="Distribute H"
            >
              ⇔
            </button>
            <button className="btn btn-sm" onClick={() => editor?.top?.()} title="Align Top">
              ⬆
            </button>
            <button className="btn btn-sm" onClick={() => editor?.ycenter?.()} title="Center V">
              ⬍
            </button>
            <button className="btn btn-sm" onClick={() => editor?.bottom?.()} title="Align Bottom">
              ⬇
            </button>
            <button
              className="btn btn-sm"
              onClick={() => editor?.yequation?.()}
              title="Distribute V"
            >
              ⇕
            </button>
          </div>
        </div>
      )}

      <div className="panel-section">
        <div className="panel-section-title">Position</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: '#999' }}>X</label>
            <input
              type="number"
              value={objProps.left}
              onChange={(e) => updateObjProp('left', +e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: '#999' }}>Y</label>
            <input
              type="number"
              value={objProps.top}
              onChange={(e) => updateObjProp('top', +e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: '#999' }}>Rotation</label>
            <input
              type="number"
              value={objProps.angle}
              onChange={(e) => updateObjProp('angle', +e.target.value)}
              className="input-field"
              min={0}
              max={360}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: '#999' }}>Opacity</label>
            <input
              type="number"
              value={objProps.opacity}
              onChange={(e) => updateObjProp('opacity', +e.target.value)}
              className="input-field"
              min={0}
              max={100}
            />
          </div>
        </div>
      </div>

      {!isImage && (
        <div className="panel-section">
          <div className="panel-section-title">Fill</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="color"
              value={objProps.fill}
              onChange={(e) => updateObjProp('fill', e.target.value)}
              style={{ width: 40, height: 32, border: 'none', cursor: 'pointer' }}
            />
            <input
              type="text"
              value={objProps.fill}
              onChange={(e) => updateObjProp('fill', e.target.value)}
              className="input-field"
              style={{ flex: 1 }}
            />
          </div>
        </div>
      )}

      <div className="panel-section">
        <div className="panel-section-title">Stroke</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="color"
            value={objProps.stroke || '#000000'}
            onChange={(e) => updateObjProp('stroke', e.target.value)}
            style={{ width: 40, height: 32, border: 'none', cursor: 'pointer' }}
          />
          <input
            type="number"
            value={objProps.strokeWidth}
            onChange={(e) => updateObjProp('strokeWidth', +e.target.value)}
            className="input-field"
            style={{ width: 60 }}
            min={0}
            placeholder="Width"
          />
        </div>
      </div>

      {/* Rounded Corners for Rect */}
      {isRect && (
        <div className="panel-section">
          <div className="panel-section-title">Rounded Corners</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="range"
              min={0}
              max={100}
              value={rounded}
              onChange={(e) => updateRounded(+e.target.value)}
              style={{ flex: 1 }}
            />
            <input
              type="number"
              value={rounded}
              onChange={(e) => updateRounded(+e.target.value)}
              className="input-field"
              style={{ width: 60 }}
              min={0}
            />
          </div>
        </div>
      )}

      {/* Shadow */}
      <div className="panel-section">
        <div
          className="panel-section-title"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          Shadow
          <input
            type="checkbox"
            checked={shadow.enabled}
            onChange={(e) => updateShadow('enabled', e.target.checked)}
          />
        </div>
        {shadow.enabled && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            <div>
              <label style={{ fontSize: 11, color: '#999' }}>Color</label>
              <input
                type="color"
                value={shadow.color}
                onChange={(e) => updateShadow('color', e.target.value)}
                style={{ width: '100%', height: 28, border: 'none', cursor: 'pointer' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#999' }}>Blur</label>
              <input
                type="number"
                value={shadow.blur}
                onChange={(e) => updateShadow('blur', +e.target.value)}
                className="input-field"
                min={0}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#999' }}>Offset X</label>
              <input
                type="number"
                value={shadow.offsetX}
                onChange={(e) => updateShadow('offsetX', +e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#999' }}>Offset Y</label>
              <input
                type="number"
                value={shadow.offsetY}
                onChange={(e) => updateShadow('offsetY', +e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        )}
      </div>

      {/* Image Filters */}
      {isImage && (
        <div className="panel-section">
          <div className="panel-section-title">Filters</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 4 }}>
            {IMAGE_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => applyFilter(f.id)}
                className={`btn btn-sm ${activeFilter === f.id ? 'btn-primary' : ''}`}
                style={{ fontSize: 11 }}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Manipulation */}
      {isImage && (
        <div className="panel-section">
          <div className="panel-section-title">Image Tools</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <ReplaceImageButton />
            <CropImageButton />
            <ClipImageButton />
          </div>
        </div>
      )}

      {/* Text Properties */}
      {isText && (
        <>
          <div className="panel-section">
            <div className="panel-section-title">Font</div>
            <div style={{ marginBottom: 8 }}>
              <label style={{ fontSize: 11, color: '#999' }}>Size</label>
              <input
                type="number"
                value={textProps.fontSize}
                onChange={(e) => updateTextProp('fontSize', +e.target.value)}
                className="input-field"
                min={8}
              />
            </div>
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
              <button
                onClick={() =>
                  updateTextProp('fontWeight', textProps.fontWeight === 'bold' ? 'normal' : 'bold')
                }
                className={`btn btn-icon ${textProps.fontWeight === 'bold' ? 'btn-primary' : ''}`}
                style={{ fontWeight: 'bold' }}
              >
                B
              </button>
              <button
                onClick={() =>
                  updateTextProp(
                    'fontStyle',
                    textProps.fontStyle === 'italic' ? 'normal' : 'italic'
                  )
                }
                className={`btn btn-icon ${textProps.fontStyle === 'italic' ? 'btn-primary' : ''}`}
                style={{ fontStyle: 'italic' }}
              >
                I
              </button>
              <button
                onClick={() => updateTextProp('underline', !textProps.underline)}
                className={`btn btn-icon ${textProps.underline ? 'btn-primary' : ''}`}
                style={{ textDecoration: 'underline' }}
              >
                U
              </button>
              <button
                onClick={() => updateTextProp('linethrough', !textProps.linethrough)}
                className={`btn btn-icon ${textProps.linethrough ? 'btn-primary' : ''}`}
                style={{ textDecoration: 'line-through' }}
              >
                S
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              <div>
                <label style={{ fontSize: 11, color: '#999' }}>Char Spacing</label>
                <input
                  type="number"
                  value={textProps.charSpacing}
                  onChange={(e) => updateTextProp('charSpacing', +e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#999' }}>Line Height</label>
                <input
                  type="number"
                  value={textProps.lineHeight}
                  onChange={(e) => updateTextProp('lineHeight', +e.target.value)}
                  className="input-field"
                  step={0.1}
                  min={0.5}
                  max={3}
                />
              </div>
            </div>
          </div>
          <div className="panel-section">
            <div className="panel-section-title">Alignment</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {['left', 'center', 'right', 'justify'].map((align) => (
                <button
                  key={align}
                  onClick={() => updateTextProp('textAlign', align)}
                  className={`btn btn-icon ${textProps.textAlign === align ? 'btn-primary' : ''}`}
                >
                  {align === 'left'
                    ? '⬅'
                    : align === 'center'
                    ? '⬌'
                    : align === 'right'
                    ? '➡'
                    : '☰'}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
