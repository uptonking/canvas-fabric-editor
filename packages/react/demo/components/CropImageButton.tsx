import React, { useState } from 'react';
import { useEditorContext } from '../../src/context/EditorContext';
import { CropperDialog } from './CropperDialog';
import { Utils } from '@kuaitu/core';

const { insertImgFile } = Utils;

export const CropImageButton: React.FC = () => {
  const { editor, selection } = useEditorContext();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState('');

  const handleOpenCropper = () => {
    if (!editor?.fabricCanvas) return;

    const activeObject = editor.fabricCanvas.getActiveObject();
    if (!activeObject || activeObject.type !== 'image') return;

    // Get the image source
    const imgElement = (activeObject as any)._element;
    if (imgElement && imgElement.src) {
      setImageSrc(imgElement.src);
      setIsDialogOpen(true);
    }
  };

  const handleCrop = async (croppedDataUrl: string) => {
    if (!editor?.fabricCanvas) return;

    const activeObject = editor.fabricCanvas.getActiveObject();
    if (!activeObject || activeObject.type !== 'image') return;

    try {
      // Convert cropped data URL to image element
      const imgEl = await insertImgFile(croppedDataUrl);

      // Replace the image source with cropped version
      activeObject.setSrc(imgEl.src, () => {
        editor.fabricCanvas.renderAll();
      });

      // Clean up
      imgEl.remove();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error applying crop:', error);
    }
  };

  const handleClose = () => {
    setIsDialogOpen(false);
  };

  // Only show button when a single image is selected
  if (selection.selectedType !== 'image') {
    return null;
  }

  return (
    <>
      <button onClick={handleOpenCropper} className="btn btn-sm" style={{ width: '100%' }}>
        Crop Image
      </button>

      <CropperDialog
        isOpen={isDialogOpen}
        imageSrc={imageSrc}
        onClose={handleClose}
        onCrop={handleCrop}
      />
    </>
  );
};
