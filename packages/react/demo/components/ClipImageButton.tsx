import React, { useState, useRef, useEffect } from 'react';
import { useEditorContext } from '../../src/context/EditorContext';

interface ClipOption {
  label: string;
  value: string;
}

const CLIP_OPTIONS: ClipOption[] = [
  { label: 'Polygon Clip', value: 'polygon' },
  { label: 'Rectangle Clip', value: 'rect' },
  { label: 'Circle Clip', value: 'circle' },
  { label: 'Triangle Clip', value: 'triangle' },
  { label: 'Polygon Clip (Inverted)', value: 'polygon-inverted' },
  { label: 'Rectangle Clip (Inverted)', value: 'rect-inverted' },
  { label: 'Circle Clip (Inverted)', value: 'circle-inverted' },
  { label: 'Triangle Clip (Inverted)', value: 'triangle-inverted' },
];

export const ClipImageButton: React.FC = () => {
  const { editor, selection } = useEditorContext();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isDropdownOpen]);

  const handleAddClipPath = (clipType: string) => {
    if (!editor) return;

    // Call the SimpleClipImagePlugin method
    editor.addClipPathToImage(clipType);
    setIsDropdownOpen(false);
  };

  const handleRemoveClip = () => {
    if (!editor) return;

    // Call the SimpleClipImagePlugin method
    editor.removeClip();
  };

  // Only show button when a single image is selected
  if (selection.selectedType !== 'image') {
    return null;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Add Clip Path Dropdown */}
      <div style={{ position: 'relative' }} ref={dropdownRef}>
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="btn btn-sm"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>Add Clip Path</span>
          <svg
            style={{
              width: 16,
              height: 16,
              transition: 'transform 0.2s',
              transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              marginTop: 4,
              background: '#fff',
              border: '1px solid #ddd',
              borderRadius: 4,
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              zIndex: 10,
              maxHeight: 256,
              overflowY: 'auto',
            }}
          >
            {CLIP_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAddClipPath(option.value)}
                className="btn btn-sm"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  borderRadius: 0,
                  border: 'none',
                  borderBottom: '1px solid #f0f0f0',
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Remove Clip Button */}
      <button onClick={handleRemoveClip} className="btn btn-sm" style={{ width: '100%' }}>
        Remove Clip
      </button>
    </div>
  );
};
