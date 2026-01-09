import { useEditorContext } from '@kuaitu/react';
import { useState, useEffect } from 'react';
import { VUE_TEMPLATES, TEMPLATE_TYPES, Template, TemplateType } from '../data/vue-templates';
import { SAMPLE_TEMPLATES } from '../data/templates';
import {
  getTemplateTypes,
  getTemplates,
  getTemplateDetail,
  getPreviewUrl,
} from '../services/templateApi';

// Check if API mode is enabled via environment variable
const USE_API = import.meta.env.VITE_USE_TEMPLATE_API === 'true';

export function TemplatesPanel() {
  const { editor } = useEditorContext();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [types, setTypes] = useState<TemplateType[]>([]);
  const [selectedType, setSelectedType] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load template types on mount
  useEffect(() => {
    if (USE_API) {
      loadTypesFromAPI();
    } else {
      setTypes(TEMPLATE_TYPES);
      setTemplates(VUE_TEMPLATES);
    }
  }, []);

  // Load templates when type changes
  useEffect(() => {
    if (USE_API && selectedType !== null) {
      loadTemplatesFromAPI(selectedType);
    } else if (!USE_API && selectedType !== null) {
      // Filter static templates by type
      const filtered = VUE_TEMPLATES.filter((t) => t.templ_type === selectedType);
      setTemplates(filtered);
    } else if (!USE_API && selectedType === null) {
      // Show all templates
      setTemplates(VUE_TEMPLATES);
    }
  }, [selectedType]);

  const loadTypesFromAPI = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTemplateTypes();
      const typesData = response.data.map((item) => ({
        id: item.id,
        name: item.attributes.name,
        sort: item.attributes.sort,
      }));
      setTypes(typesData.sort((a, b) => a.sort - b.sort));
    } catch (err) {
      console.error('Failed to load template types:', err);
      setError('Failed to load template categories');
      // Fallback to static data
      setTypes(TEMPLATE_TYPES);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplatesFromAPI = async (typeId: number) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTemplates({ typeId, pageSize: 50 });
      const templatesData: Template[] = response.data.map((item) => ({
        id: item.id,
        name: item.attributes.name,
        preview: getPreviewUrl(item.attributes.img),
        json: {}, // Will be loaded when clicked
        templ_type: typeId,
      }));
      setTemplates(templatesData);
    } catch (err) {
      console.error('Failed to load templates:', err);
      setError('Failed to load templates');
      // Fallback to static data
      const filtered = VUE_TEMPLATES.filter((t) => t.templ_type === typeId);
      setTemplates(filtered);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplate = async (template: Template) => {
    if (!editor) return;

    try {
      setLoading(true);
      setError(null);

      let templateData = template;

      // If using API and template JSON is empty, fetch it
      if (USE_API && (!template.json || Object.keys(template.json).length === 0)) {
        const response = await getTemplateDetail(template.id);
        templateData = {
          ...template,
          json: response.data.attributes.json,
        };
      }

      // Load template directly (WorkspacePlugin.hookImportAfter handles auto-fit)
      editor.loadJSON?.(JSON.stringify(templateData.json));
    } catch (err) {
      console.error('Failed to load template:', err);
      setError('Failed to load template');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleTemplate = (template: (typeof SAMPLE_TEMPLATES)[0]) => {
    if (!editor) return;
    editor.loadJSON?.(JSON.stringify(template.json));
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '0 8px' }}>
      {/* Data source indicator */}
      <div
        style={{
          padding: '8px',
          marginBottom: '8px',
          background: USE_API ? '#e8f4fd' : '#f0f0f0',
          borderRadius: 4,
          fontSize: 11,
          color: '#666',
        }}
      >
        {USE_API ? '📡 API Mode' : '💾 Static Data Mode'}
      </div>

      {error && (
        <div
          style={{
            padding: '8px',
            marginBottom: '8px',
            background: '#fff2f0',
            borderRadius: 4,
            fontSize: 12,
            color: '#cf1322',
          }}
        >
          {error}
        </div>
      )}

      {/* Vue Templates Section */}
      <div className="panel-section">
        <div className="panel-section-title">Vue Demo Templates</div>

        {/* Template type filter */}
        {types.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <select
              value={selectedType || ''}
              onChange={(e) => setSelectedType(e.target.value ? Number(e.target.value) : null)}
              style={{
                width: '100%',
                padding: '6px 8px',
                borderRadius: 4,
                border: '1px solid #ddd',
                fontSize: 12,
              }}
              disabled={loading}
            >
              <option value="">All Templates</option>
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {loading && (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>Loading...</div>
        )}

        {!loading && templates.length === 0 && (
          <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>No templates found</div>
        )}

        {!loading && templates.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {templates.map((template) => (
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
                  onError={(e) => {
                    // Fallback to placeholder on image load error
                    e.currentTarget.src =
                      'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 120 80"><rect fill="%23f0f0f0" width="120" height="80"/><text x="60" y="45" fill="%23999" text-anchor="middle" font-size="10">No Preview</text></svg>';
                  }}
                />
                <div
                  style={{ padding: '6px 8px', fontSize: 12, color: '#333', background: '#f9f9f9' }}
                >
                  {template.name}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sample Templates Section */}
      <div className="panel-section" style={{ marginTop: 16 }}>
        <div className="panel-section-title">Sample Templates</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {SAMPLE_TEMPLATES.map((template) => (
            <div
              key={template.id}
              onClick={() => loadSampleTemplate(template)}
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
