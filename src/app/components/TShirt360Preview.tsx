import React, { useState, useRef, useEffect } from 'react';

interface Props {
  images?: string[]; // ordered frames for 360 view
  width?: number;
  height?: number;
  customization?: any; // design overlay data (text, color, etc.)
}

export default function TShirt360Preview({ images = [], width = 500, height = 500, customization }: Props) {
  const [frame, setFrame] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!images.length) return;
    const id = setInterval(() => {
      setFrame((f) => (f + 1) % images.length);
    }, 1200);
    return () => clearInterval(id);
  }, [images]);

  const onDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startX.current = e.clientX;
  };

  const onUp = () => {
    setIsDragging(false);
    startX.current = null;
  };

  const onMove = (e: React.MouseEvent) => {
    if (!isDragging || startX.current === null || !images.length) return;
    const dx = e.clientX - startX.current;
    const deltaFrames = Math.floor(dx / 8);
    if (deltaFrames !== 0) {
      startX.current = e.clientX;
      setFrame((f) => {
        const next = (f - deltaFrames) % images.length;
        return next < 0 ? next + images.length : next;
      });
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={onDown}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      onMouseMove={onMove}
      style={{ width, height, position: 'relative', userSelect: 'none' }}
      className="rounded-lg overflow-hidden bg-white flex items-center justify-center"
    >
      {images && images.length > 0 ? (
        <img
          src={images[frame]}
          alt={`tshirt-frame-${frame}`}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      ) : (
        <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}>
          <div style={{ textAlign: 'center', color: '#666' }}>T-shirt 360 frames not provided</div>
        </div>
      )}

      {/* Design overlay: simple text render for now */}
      {customization && customization.text && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            textAlign: 'center',
            whiteSpace: 'pre-wrap',
          }}
        >
          <span
            style={{
              fontSize: Math.max(16, customization.fontSize || 36),
              fontFamily: customization.font || 'Arial, sans-serif',
              color: customization.color === '#FFFFFF' ? '#000000' : '#FFFFFF',
              background: 'rgba(0,0,0,0.0)',
              WebkitTextStroke: '0.5px rgba(0,0,0,0.25)'
            }}
          >
            {customization.text}
          </span>
        </div>
      )}
    </div>
  );
}
