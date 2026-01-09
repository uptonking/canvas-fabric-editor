import { useState } from 'react';
import { useEditorContext } from '@kuaitu/react';
import { SAMPLE_MATERIALS } from '../data/templates';

const CATEGORIES = [
  { id: 'all', name: 'All' },
  { id: 'shapes', name: 'Shapes' },
  { id: 'icons', name: 'Icons' },
  { id: 'arrows', name: 'Arrows' },
  { id: 'nature', name: 'Nature' },
];

export function MaterialsPanel() {
  const { editor } = useEditorContext();
  const [category, setCategory] = useState('all');

  const filteredMaterials =
    category === 'all' ? SAMPLE_MATERIALS : SAMPLE_MATERIALS.filter((m) => m.category === category);

  const addMaterial = (svg: string) => {
    editor?.addBaseType?.({ type: 'svg', svg });
  };

  return (
    <div style={{ height: '100%', overflowY: 'auto' }}>
      <div className="panel-section">
        <div className="panel-section-title">Category</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`btn btn-sm ${category === cat.id ? 'btn-primary' : ''}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
      <div className="panel-section">
        <div className="panel-section-title">Materials ({filteredMaterials.length})</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {filteredMaterials.map((material) => (
            <button
              key={material.id}
              onClick={() => addMaterial(material.svg)}
              className="tool-btn"
              title={material.name}
              style={{ height: 48, padding: 8 }}
            >
              <div
                dangerouslySetInnerHTML={{ __html: material.svg }}
                style={{ width: 28, height: 28 }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
