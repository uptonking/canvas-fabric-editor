import React, { useState, useRef, useCallback, useEffect } from 'react';
import Cropper, { ReactCropperElement } from 'react-cropper';
import 'cropperjs/dist/cropper.css';

interface CropperDialogProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  onCrop: (croppedDataUrl: string) => void;
}

type AspectRatio = [number, number] | null;

const ASPECT_RATIOS: { label: string; ratio: AspectRatio; width?: string; height?: string }[] = [
  { label: 'Free', ratio: null },
  { label: '1:1', ratio: [1, 1], width: '70px', height: '70px' },
  { label: '2:3', ratio: [2, 3], width: 'calc(70px * 2 / 3)', height: '70px' },
  { label: '3:2', ratio: [3, 2], width: '70px', height: 'calc(70px * 2 / 3)' },
  { label: '4:3', ratio: [4, 3], width: '70px', height: 'calc(70px * 3 / 4)' },
  { label: '3:4', ratio: [3, 4], width: 'calc(70px * 3 / 4)', height: '70px' },
  { label: '16:9', ratio: [16, 9], width: '70px', height: 'calc(70px * 9 / 16)' },
  { label: '9:16', ratio: [9, 16], width: 'calc(70px * 9 / 16)', height: '70px' },
];

export const CropperDialog: React.FC<CropperDialogProps> = ({
  isOpen,
  imageSrc,
  onClose,
  onCrop,
}) => {
  const cropperRef = useRef<ReactCropperElement>(null);
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>(null);
  const [cropWidth, setCropWidth] = useState<number>(0);
  const [cropHeight, setCropHeight] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setSelectedRatio(null);
    }
  }, [isOpen]);

  const handleCrop = useCallback(() => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      const croppedCanvas = cropper.getCroppedCanvas();
      const croppedDataUrl = croppedCanvas.toDataURL('image/png');
      onCrop(croppedDataUrl);
    }
  }, [onCrop]);

  const handleRatioChange = useCallback((ratio: AspectRatio) => {
    setSelectedRatio(ratio);
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      if (ratio) {
        cropper.setAspectRatio(ratio[0] / ratio[1]);
      } else {
        cropper.setAspectRatio(NaN); // Free aspect ratio
      }
    }
  }, []);

  const handleCropMove = useCallback(() => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      const cropBoxData = cropper.getCropBoxData();
      setCropWidth(Math.round(cropBoxData.width));
      setCropHeight(Math.round(cropBoxData.height));
      setLoading(false);
    }
  }, []);

  const handleWidthChange = useCallback(
    (value: number) => {
      const cropper = cropperRef.current?.cropper;
      if (cropper && selectedRatio) {
        const newHeight = (value * selectedRatio[1]) / selectedRatio[0];
        setCropHeight(Math.round(newHeight));
        cropper.setCropBoxData({ width: value, height: newHeight });
      } else if (cropper) {
        cropper.setCropBoxData({ width: value });
      }
      setCropWidth(value);
    },
    [selectedRatio]
  );

  const handleHeightChange = useCallback(
    (value: number) => {
      const cropper = cropperRef.current?.cropper;
      if (cropper && selectedRatio) {
        const newWidth = (value * selectedRatio[0]) / selectedRatio[1];
        setCropWidth(Math.round(newWidth));
        cropper.setCropBoxData({ width: newWidth, height: value });
      } else if (cropper) {
        cropper.setCropBoxData({ height: value });
      }
      setCropHeight(value);
    },
    [selectedRatio]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-[90vw] h-[90vh] max-w-7xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-xl font-semibold">Crop Image</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - Options */}
          <div className="w-64 p-4 border-r overflow-y-auto">
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-2">
                {ASPECT_RATIOS.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleRatioChange(item.ratio)}
                    className={`h-20 rounded border-2 flex items-center justify-center transition-colors ${
                      JSON.stringify(selectedRatio) === JSON.stringify(item.ratio)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    {item.ratio ? (
                      <div
                        className="bg-gray-300 rounded flex items-center justify-center text-xs"
                        style={{ width: item.width, height: item.height }}
                      >
                        {item.label}
                      </div>
                    ) : (
                      <span className="text-sm">{item.label}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Crop Size</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={cropWidth}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Width"
                />
                <span className="text-gray-500">×</span>
                <input
                  type="number"
                  value={cropHeight}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Height"
                />
              </div>
            </div>
          </div>

          {/* Center - Cropper */}
          <div className="flex-1 p-4 bg-gray-100 relative">
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
                  <p className="text-gray-600">Loading image...</p>
                </div>
              </div>
            )}
            <Cropper
              ref={cropperRef}
              src={imageSrc}
              style={{ height: '100%', width: '100%' }}
              aspectRatio={selectedRatio ? selectedRatio[0] / selectedRatio[1] : NaN}
              guides={true}
              crop={handleCropMove}
              ready={() => setLoading(false)}
              viewMode={1}
              dragMode="move"
              cropBoxMovable={true}
              cropBoxResizable={true}
              toggleDragModeOnDblclick={false}
              background={false}
              responsive={true}
              autoCropArea={0.8}
              checkOrientation={false}
            />
          </div>

          {/* Right Panel - Preview */}
          <div className="w-32 p-4 border-l flex flex-col items-center">
            <div className="text-sm font-medium mb-2">Preview</div>
            <div
              className="border border-blue-300 rounded overflow-hidden"
              style={{ width: '100px', height: '100px' }}
            >
              <img
                src={imageSrc}
                alt="Preview"
                style={{
                  maxWidth: 'none',
                  transform: cropperRef.current?.cropper
                    ? `scale(${100 / (cropperRef.current.cropper.getCropBoxData().width || 100)})`
                    : 'scale(1)',
                  transformOrigin: 'top left',
                }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCrop}
            className="px-4 py-2 text-white bg-blue-500 rounded hover:bg-blue-600 transition-colors"
          >
            Crop
          </button>
        </div>
      </div>
    </div>
  );
};
