import React, { useState, useRef, useEffect } from 'react';

interface Props {
  images?: string[]; // ordered frames for 360 view
  width?: number;
  height?: number;
  customization?: any; // design overlay data (text, color, etc.)
  designImage?: string | null;
  designPos?: { x: number; y: number };
  designScale?: number;
  onUpdateDesignPos?: (pos: { x: number; y: number }) => void;
  onUpdateTextPos?: (pos: { x: number; y: number }) => void;
}

export default function TShirt360Preview(props: Props) {
  const { images = [], width = 500, height = 500, customization, designImage, designPos, designScale = 1, onUpdateDesignPos, onUpdateTextPos } = props;
  const [frame, setFrame] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragTarget = useRef<'design' | 'text' | null>(null);
  const startPos = useRef<{ x: number; y: number } | null>(null);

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

  // Overlay drag handlers (design/text)
  const onOverlayMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (designImage) {
      dragTarget.current = 'design';
      startPos.current = { x, y };
    } else if (customization?.text) {
      dragTarget.current = 'text';
      startPos.current = { x, y };
    }
    setIsDragging(true);
  };

  const onOverlayMouseMove = (e: React.MouseEvent) => {
    if (!dragTarget.current || !startPos.current) return;
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - startPos.current.x;
    const dy = y - startPos.current.y;
    startPos.current = { x, y };
    if (dragTarget.current === 'design' && onUpdateDesignPos) {
      const cur = designPos || { x: width / 2, y: height / 2 };
      onUpdateDesignPos({ x: cur.x + dx, y: cur.y + dy });
    }
    if (dragTarget.current === 'text' && onUpdateTextPos) {
      const cur = customization?.textPosition || { x: width / 2, y: height / 2 };
      onUpdateTextPos({ x: cur.x + dx, y: cur.y + dy });
    }
  };

  const onOverlayMouseUp = (e: React.MouseEvent) => {
    dragTarget.current = null;
    startPos.current = null;
    setIsDragging(false);
    e.stopPropagation();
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

      {/* Design overlay: image and text positioned by parent */}
      {designImage && (
        <img
          src={designImage}
          alt="design"
          onMouseDown={onOverlayMouseDown}
          onMouseMove={onOverlayMouseMove}
          onMouseUp={onOverlayMouseUp}
          style={{
            position: 'absolute',
            left: (designPos?.x ?? width / 2) + 'px',
            top: (designPos?.y ?? height / 2) + 'px',
            transform: 'translate(-50%, -50%)',
            width: `${200 * (designScale || 1)}px`,
            pointerEvents: 'auto',
            cursor: 'move',
            userSelect: 'none'
          }}
        />
      )}
      {customization && customization.text && (
        <div
          onMouseDown={onOverlayMouseDown}
          onMouseMove={onOverlayMouseMove}
          onMouseUp={onOverlayMouseUp}
          style={{
            position: 'absolute',
            left: (customization.textPosition?.x ?? width / 2) + 'px',
            top: (customization.textPosition?.y ?? height / 2) + 'px',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'auto',
            textAlign: 'center',
            whiteSpace: 'pre-wrap',
            cursor: 'move'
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
