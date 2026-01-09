# @kuaitu/react

React wrapper for the kuaitu image editor core.

## Installation

```bash
pnpm add @kuaitu/react fabric
```

## Quick Start

### Simple Usage

```tsx
import { ImageEditor } from '@kuaitu/react';

function App() {
  return (
    <ImageEditor
      width={800}
      height={600}
      onReady={(editor) => console.log('Editor ready!', editor)}
    />
  );
}
```

### Composable Usage

```tsx
import { EditorProvider, Canvas, useEditorContext } from '@kuaitu/react';

function MyToolbar() {
  const { editor, history, zoom } = useEditorContext();

  return (
    <div>
      <button onClick={history.undo} disabled={!history.canUndo}>Undo</button>
      <button onClick={history.redo} disabled={!history.canRedo}>Redo</button>
      <button onClick={zoom.zoomIn}>Zoom In</button>
    </div>
  );
}

function App() {
  return (
    <EditorProvider>
      <MyToolbar />
      <div id="workspace">
        <Canvas />
      </div>
    </EditorProvider>
  );
}
```

## API

### Components

| Component | Description |
|-----------|-------------|
| `ImageEditor` | All-in-one editor with canvas |
| `Canvas` | Canvas element (use inside EditorProvider) |
| `EditorProvider` | Context provider for editor state |

### Hooks

| Hook | Returns |
|------|---------|
| `useEditorContext()` | `{ editor, isReady, selection, history, zoom }` |
| `useSelection(editor)` | `{ mode, selectedIds, selectedType }` |
| `useHistory(editor)` | `{ canUndo, canRedo, undo, redo }` |
| `useZoom(editor)` | `{ zoomIn, zoomOut, zoomToFit, zoomTo100 }` |

### Editor Methods

```ts
// Add elements
editor.addBaseType({ type: 'rect', width: 100, height: 100, fill: '#2d8cf0' });
editor.addBaseType({ type: 'circle', radius: 50, fill: '#19be6b' });
editor.addBaseType({ type: 'i-text', text: 'Hello', fontSize: 40 });

// Canvas
editor.setSize(800, 600);
editor.clear();
editor.saveJson();
editor.saveImg();
editor.loadJSON(jsonString, callback);

// Object operations
editor.clone();
editor.lock();
editor.unLock();
editor.flip('X');
editor.flip('Y');
editor.group();
editor.unGroup();

// Alignment
editor.centerH();
editor.centerV();

// Layers
editor.up();
editor.down();
editor.toFront();
editor.toBack();
```

## Run Demo

```bash
cd packages/react
pnpm dev
```
