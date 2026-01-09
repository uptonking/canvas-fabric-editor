import { useState } from 'react';
import { useEditorContext } from '@kuaitu/react';

const SHAPES = [
  { id: 'rect', label: 'Rectangle', icon: '▢' },
  { id: 'circle', label: 'Circle', icon: '○' },
  { id: 'triangle', label: 'Triangle', icon: '△' },
  { id: 'polygon', label: 'Polygon', icon: '⬡' },
];

const TEXT_TOOLS = [
  { id: 'itext', label: 'Text', icon: 'T' },
  { id: 'textbox', label: 'Text Box', icon: '¶' },
];

const DRAW_TOOLS = [
  { id: 'line', label: 'Line', icon: '/' },
  { id: 'arrow', label: 'Arrow', icon: '→' },
  { id: 'thinArrow', label: 'Thin Arrow', icon: '➤' },
  { id: 'freeDraw', label: 'Free Draw', icon: '✎' },
  { id: 'polygon', label: 'Draw Polygon', icon: '⬠' },
];

export function LeftSidebar() {
  const { editor, isReady } = useEditorContext();
  const [activeDrawTool, setActiveDrawTool] = useState<string | null>(null);

  const addShape = (type: string) => {
    if (!editor || !isReady) return;
    const baseProps = { left: 100, top: 100 };

    switch (type) {
      case 'rect':
        editor.addBaseType?.({
          ...baseProps,
          type: 'rect',
          width: 100,
          height: 100,
          fill: '#2d8cf0',
        });
        break;
      case 'circle':
        editor.addBaseType?.({ ...baseProps, type: 'circle', radius: 50, fill: '#19be6b' });
        break;
      case 'triangle':
        editor.addBaseType?.({
          ...baseProps,
          type: 'triangle',
          width: 100,
          height: 100,
          fill: '#ff9900',
        });
        break;
      case 'polygon':
        editor.addBaseType?.({
          ...baseProps,
          type: 'polygon',
          fill: '#ed4014',
          radius: 50,
          sides: 5,
        });
        break;
      case 'itext':
        editor.addBaseType?.({
          ...baseProps,
          type: 'i-text',
          text: 'Text',
          fontSize: 40,
          fill: '#333',
        });
        break;
      case 'textbox':
        editor.addBaseType?.({
          ...baseProps,
          type: 'textbox',
          text: 'Text Box\nDouble click to edit',
          width: 200,
          fontSize: 24,
          fill: '#333',
        });
        break;
    }
  };

  const handleDrawTool = (type: string) => {
    if (!editor || !isReady) return;

    // Deactivate current tool
    if (activeDrawTool) {
      if (activeDrawTool === 'freeDraw') editor.endDraw?.();
      else if (activeDrawTool === 'polygon') editor.endTextPathDraw?.();
      else editor.setMode?.(false);
    }

    if (activeDrawTool === type) {
      setActiveDrawTool(null);
      return;
    }

    switch (type) {
      case 'line':
        editor.setLineType?.('line');
        editor.setMode?.(true);
        break;
      case 'arrow':
        editor.setLineType?.('arrow');
        editor.setMode?.(true);
        break;
      case 'thinArrow':
        editor.setLineType?.('thinTailArrow');
        editor.setMode?.(true);
        break;
      case 'freeDraw':
        editor.startDraw?.({ width: 3 });
        break;
      case 'polygon':
        editor.beginDrawPolygon?.();
        break;
    }
    setActiveDrawTool(type);
  };

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        editor?.addBaseType?.({ type: 'image', src: reader.result as string });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleSvgUpload = () => {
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

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div className="panel-section">
        <div className="panel-section-title">Shapes</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {SHAPES.map((shape) => (
            <button
              key={shape.id}
              onClick={() => addShape(shape.id)}
              className="tool-btn"
              title={shape.label}
              style={{ height: 40, fontSize: 18 }}
            >
              {shape.icon}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Text</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
          {TEXT_TOOLS.map((tool) => (
            <button
              key={tool.id}
              onClick={() => addShape(tool.id)}
              className="tool-btn"
              title={tool.label}
              style={{ height: 36, fontSize: 16 }}
            >
              {tool.icon} <span style={{ fontSize: 12, marginLeft: 4 }}>{tool.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Drawing</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {DRAW_TOOLS.map((tool) => (
            <button
              key={tool.id}
              onClick={() => handleDrawTool(tool.id)}
              className={`tool-btn ${activeDrawTool === tool.id ? 'active' : ''}`}
              title={tool.label}
              style={{ height: 36, fontSize: 16 }}
            >
              {tool.icon}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Insert</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button
            onClick={handleImageUpload}
            className="tool-btn"
            style={{ justifyContent: 'flex-start', padding: '8px 12px' }}
          >
            🖼 Upload Image
          </button>
          <button
            onClick={handleSvgUpload}
            className="tool-btn"
            style={{ justifyContent: 'flex-start', padding: '8px 12px' }}
          >
            📐 Upload SVG
          </button>
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-section-title">Codes</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
          <button
            onClick={() => editor?.addQrCode?.()}
            className="tool-btn"
            style={{ height: 36, fontSize: 12 }}
          >
            QR Code
          </button>
          <button
            onClick={() => editor?.addBarcode?.()}
            className="tool-btn"
            style={{ height: 36, fontSize: 12 }}
          >
            Barcode
          </button>
        </div>
      </div>
    </div>
  );
}
