import { useEffect, useState } from 'react';
import { EditorProvider, Canvas, useEditorContext } from '@kuaitu/react';
import { LeftSidebar } from './components/LeftSidebar';
import { LayersPanel } from './components/LayersPanel';
import { TemplatesPanel } from './components/TemplatesPanel';
import { MaterialsPanel } from './components/MaterialsPanel';
import { FontStylesPanel } from './components/FontStylesPanel';
import { RightSidebar } from './components/RightSidebar';
import { TopBar } from './components/TopBar';
import { ZoomControls, DragModeToggle } from './components/CanvasControls';

type TabType = 'templates' | 'tools' | 'fonts' | 'materials' | 'layers';

function LeftPanel() {
  const [tab, setTab] = useState<TabType>('templates');

  return (
    <div className="left-panel">
      <div className="tab-bar">
        <button
          onClick={() => setTab('templates')}
          className={`tab-btn ${tab === 'templates' ? 'active' : ''}`}
        >
          Templates
        </button>
        <button
          onClick={() => setTab('tools')}
          className={`tab-btn ${tab === 'tools' ? 'active' : ''}`}
        >
          Tools
        </button>
        <button
          onClick={() => setTab('fonts')}
          className={`tab-btn ${tab === 'fonts' ? 'active' : ''}`}
        >
          Fonts
        </button>
        <button
          onClick={() => setTab('materials')}
          className={`tab-btn ${tab === 'materials' ? 'active' : ''}`}
        >
          Materials
        </button>
        <button
          onClick={() => setTab('layers')}
          className={`tab-btn ${tab === 'layers' ? 'active' : ''}`}
        >
          Layers
        </button>
      </div>
      <div className="tab-content">
        {tab === 'templates' && <TemplatesPanel />}
        {tab === 'tools' && <LeftSidebar />}
        {tab === 'fonts' && <FontStylesPanel />}
        {tab === 'materials' && <MaterialsPanel />}
        {tab === 'layers' && <LayersPanel />}
      </div>
    </div>
  );
}

function EditorLayout() {
  const { editor, isReady } = useEditorContext();

  useEffect(() => {
    if (isReady && editor) {
      editor.setSize?.(800, 600);
      editor.rulerEnable?.();
    }
  }, [isReady, editor]);

  return (
    <div className="editor-layout">
      <TopBar />
      <div className="editor-main">
        <LeftPanel />
        <div className="canvas-area">
          <div id="workspace">
            <Canvas />
          </div>
          <div className="canvas-shadow" />
          <ZoomControls />
          <DragModeToggle />
        </div>
        <RightSidebar />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <EditorProvider>
      <EditorLayout />
    </EditorProvider>
  );
}
