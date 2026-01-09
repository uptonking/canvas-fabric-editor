import { useEditorContext } from '@kuaitu/react';
import { SAMPLE_TEMPLATES } from '../data/templates';

export function TemplatesPanel() {
  const { editor } = useEditorContext();

  const loadTemplate = (template: (typeof SAMPLE_TEMPLATES)[0]) => {
    if (!editor) return;
    // Load template directly (WorkspacePlugin.hookImportAfter handles auto-fit)
    editor.loadJSON?.(JSON.stringify(template.json));
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div className="panel-section">
        <div className="panel-section-title">Templates</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {SAMPLE_TEMPLATES.map((template) => (
            <div
              key={template.id}
              onClick={() => loadTemplate(template)}
              style={{
                cursor: 'pointer',
                borderRadius: 6,
                overflow: 'hidden',
                border: '1px solid #eee',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#2d8cf0';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(45,140,240,0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#eee';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <img
                src={template.preview}
                alt={template.name}
                style={{ width: '100%', height: 80, objectFit: 'cover', display: 'block' }}
              />
              <div
                style={{ padding: '6px 8px', fontSize: 12, color: '#333', background: '#f9f9f9' }}
              >
                {template.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
