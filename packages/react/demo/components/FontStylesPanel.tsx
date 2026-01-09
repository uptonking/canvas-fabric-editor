import { useEditorContext } from '@kuaitu/react';

const FONT_STYLES = [
  { id: 'heading1', name: 'Heading 1', fontSize: 48, fontWeight: 'bold', preview: 'Aa' },
  { id: 'heading2', name: 'Heading 2', fontSize: 36, fontWeight: 'bold', preview: 'Aa' },
  { id: 'heading3', name: 'Heading 3', fontSize: 28, fontWeight: 'bold', preview: 'Aa' },
  { id: 'subtitle', name: 'Subtitle', fontSize: 24, fontWeight: 'normal', preview: 'Aa' },
  { id: 'body', name: 'Body Text', fontSize: 16, fontWeight: 'normal', preview: 'Aa' },
  { id: 'caption', name: 'Caption', fontSize: 12, fontWeight: 'normal', preview: 'Aa' },
  {
    id: 'quote',
    name: 'Quote',
    fontSize: 20,
    fontWeight: 'normal',
    fontStyle: 'italic',
    preview: '"Aa"',
  },
  { id: 'label', name: 'Label', fontSize: 14, fontWeight: 'bold', charSpacing: 100, preview: 'AA' },
];

const PRESET_TEXTS = [
  { id: 'title', text: 'Add a Title', fontSize: 48, fontWeight: 'bold' },
  { id: 'subtitle', text: 'Add a Subtitle', fontSize: 24 },
  { id: 'body', text: 'Add body text here. Click to edit.', fontSize: 16, width: 300 },
  { id: 'quote', text: '"Add an inspiring quote"', fontSize: 20, fontStyle: 'italic' },
  { id: 'cta', text: 'Click Here', fontSize: 18, fontWeight: 'bold' },
];

export function FontStylesPanel() {
  const { editor } = useEditorContext();

  const addTextStyle = (style: (typeof FONT_STYLES)[0]) => {
    editor?.addBaseType?.({
      type: 'textbox',
      text: 'Your Text Here',
      fontSize: style.fontSize,
      fontWeight: style.fontWeight || 'normal',
      fontStyle: (style as any).fontStyle || 'normal',
      charSpacing: (style as any).charSpacing || 0,
      fill: '#333333',
      left: 100,
      top: 100,
      width: 300,
    });
  };

  const addPresetText = (preset: (typeof PRESET_TEXTS)[0]) => {
    editor?.addBaseType?.({
      type: 'textbox',
      text: preset.text,
      fontSize: preset.fontSize,
      fontWeight: (preset as any).fontWeight || 'normal',
      fontStyle: (preset as any).fontStyle || 'normal',
      fill: '#333333',
      left: 100,
      top: 100,
      width: (preset as any).width || 400,
    });
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div className="panel-section">
        <div className="panel-section-title">Quick Add</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {PRESET_TEXTS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => addPresetText(preset)}
              className="tool-btn"
              style={{ justifyContent: 'flex-start', padding: '10px 12px', textAlign: 'left' }}
            >
              <span
                style={{
                  fontSize: preset.fontSize > 24 ? 16 : 14,
                  fontWeight: (preset as any).fontWeight || 'normal',
                  fontStyle: (preset as any).fontStyle || 'normal',
                }}
              >
                {preset.text}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="panel-section">
        <div className="panel-section-title">Text Styles</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {FONT_STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => addTextStyle(style)}
              className="tool-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 12px',
                justifyContent: 'flex-start',
              }}
            >
              <span
                style={{
                  fontSize: Math.min(style.fontSize, 24),
                  fontWeight: style.fontWeight,
                  fontStyle: (style as any).fontStyle || 'normal',
                  letterSpacing: (style as any).charSpacing ? 2 : 0,
                  width: 40,
                }}
              >
                {style.preview}
              </span>
              <span style={{ fontSize: 13, color: '#666' }}>{style.name}</span>
              <span style={{ fontSize: 11, color: '#999', marginLeft: 'auto' }}>
                {style.fontSize}px
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
