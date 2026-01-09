import React from 'react';
import { useEditorContext } from '../../src/context/EditorContext';
import { Utils } from '@kuaitu/core';

const { getImgStr, selectFiles, insertImgFile } = Utils;

export const ReplaceImageButton: React.FC = () => {
  const { editor, selection } = useEditorContext();

  const handleReplaceImage = async () => {
    if (!editor?.fabricCanvas) return;

    const activeObject = editor.fabricCanvas.getActiveObject();
    if (!activeObject || activeObject.type !== 'image') return;

    try {
      // Select new image file
      const [file] = await selectFiles({ accept: 'image/*', multiple: false });
      if (!file) return;

      // Convert to string
      const fileStr = await getImgStr(file);
      // Convert string to image element
      const imgEl = await insertImgFile(fileStr);

      // Get current dimensions and scale
      const width = activeObject.get('width');
      const height = activeObject.get('height');
      const scaleX = activeObject.get('scaleX');
      const scaleY = activeObject.get('scaleY');

      // Replace image source
      activeObject.setSrc(imgEl.src, () => {
        // Maintain aspect ratio by adjusting scale
        activeObject.set('scaleX', (width * scaleX) / imgEl.width);
        activeObject.set('scaleY', (height * scaleY) / imgEl.height);
        editor.fabricCanvas.renderAll();
      });

      // Clean up
      imgEl.remove();
    } catch (error) {
      console.error('Error replacing image:', error);
    }
  };

  // Only show button when a single image is selected
  if (selection.selectedType !== 'image') {
    return null;
  }

  return (
    <button onClick={handleReplaceImage} className="btn btn-sm" style={{ width: '100%' }}>
      Replace Image
    </button>
  );
};
