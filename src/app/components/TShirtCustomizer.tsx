import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../data/products';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { CustomizationData, useCart } from '../contexts/CartContext';
import TShirt360Preview from './TShirt360Preview';
import { ArrowLeft, ShoppingCart, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';

interface TShirtCustomizerProps {
  product: Product;
  onBack: () => void;
}

export function TShirtCustomizer({ product, onBack }: TShirtCustomizerProps) {
  const { addToCart } = useCart();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const [customization, setCustomization] = useState<CustomizationData>({
    color: product.customizationOptions.colors?.[0] || '#FFFFFF',
    size: product.customizationOptions.sizes?.[2] || 'M',
    text: 'Your Text Here',
    font: product.customizationOptions.fonts?.[0] || 'Arial',
    fontSize: 48,
    textPosition: { x: 250, y: 250 },
  });

  const [showPreview, setShowPreview] = useState(false);
  const [designImage, setDesignImage] = useState<string | null>(null);
  const [designPos, setDesignPos] = useState({ x: 250, y: 200 });
  const [designScale, setDesignScale] = useState(1);
  const draggingRef = useRef<{ type: 'design' | 'text' | null; offsetX: number; offsetY: number }>({ type: null, offsetX: 0, offsetY: 0 });

  useEffect(() => {
    drawCanvas();
  }, [customization]);

  useEffect(() => {
    // redraw when design or positions change
    drawCanvas();
  }, [designImage, designPos, designScale, showPreview]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Fill background (light neutral)
    ctx.fillStyle = '#f6f7fb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw based on product type
    if (product.type === 'pet-bowl') {
      // Draw pet bowl
      ctx.fillStyle = customization.color || '#C0C0C0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw bowl shape (ellipse at bottom)
      ctx.beginPath();
      ctx.ellipse(250, 350, 180, 80, 0, 0, 2 * Math.PI);
      ctx.fillStyle = customization.color || '#C0C0C0';
      ctx.fill();
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw bowl rim
      ctx.beginPath();
      ctx.ellipse(250, 350, 180, 80, 0, 0, 2 * Math.PI);
      ctx.strokeStyle = '#666666';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (product.type === 'mug') {
      // Draw mug
      ctx.fillStyle = customization.color || '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw mug body
      ctx.beginPath();
      ctx.roundRect(150, 150, 200, 250, 20);
      ctx.fillStyle = customization.color || '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw handle
      ctx.beginPath();
      ctx.arc(380, 250, 30, -Math.PI/2, Math.PI/2);
      ctx.lineWidth = 8;
      ctx.strokeStyle = customization.color || '#FFFFFF';
      ctx.stroke();
    } else {
      // T-shirt / Hoodie body (filled shape)
      ctx.save();
      const baseX = 50, baseY = 40, w = 400, h = 420;
      // draw body
      ctx.beginPath();
      ctx.moveTo(baseX + 60, baseY + 40);
      ctx.lineTo(baseX + 60, baseY + h - 60);
      ctx.lineTo(baseX + w - 60, baseY + h - 60);
      ctx.lineTo(baseX + w - 60, baseY + 40);
      // neck
      ctx.moveTo(baseX + 140, baseY + 40);
      ctx.quadraticCurveTo(baseX + 200, baseY, baseX + 260, baseY + 40);
      // sleeves
      ctx.moveTo(baseX + 60, baseY + 40);
      ctx.quadraticCurveTo(baseX + 10, baseY + 80, baseX + 60, baseY + 120);
      ctx.moveTo(baseX + w - 60, baseY + 40);
      ctx.quadraticCurveTo(baseX + w - 10, baseY + 80, baseX + w - 60, baseY + 120);
      ctx.closePath();
      ctx.fillStyle = customization.color || '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d1d5db';
      ctx.stroke();
      ctx.restore();
    }

    // Draw text for all product types
    if (customization.text) {
      ctx.font = `${customization.fontSize}px ${customization.font}`;
      ctx.fillStyle = customization.color === '#FFFFFF' ? '#000000' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        customization.text,
        customization.textPosition?.x || 250,
        customization.textPosition?.y || (product.type === 'pet-bowl' ? 200 : product.type === 'mug' ? 250 : 250)
      );
    }

    // Draw uploaded design image if present
    if (designImage) {
      const img = new Image();
      img.src = designImage;
      img.onload = () => {
        const baseW = 200 * designScale;
        const baseH = (img.height / img.width) * baseW;
        const x = designPos.x - baseW / 2;
        const y = designPos.y - baseH / 2;
        ctx.drawImage(img, x, y, baseW, baseH);
      };
    }
  };

  const handleAddToCart = () => {
    const canvas = canvasRef.current;
    const thumbnail = canvas?.toDataURL('image/png');
    
    addToCart({
      productId: product.id,
      productName: product.name,
      productType: product.type,
      basePrice: product.basePrice,
      quantity: 1,
      customization,
      thumbnail,
    });

    toast.success('Added to cart!', {
      description: `${product.name} has been added to your cart.`,
    });
  };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        setDesignImage(String(reader.result));
        // reset position center
        setDesignPos({ x: 250, y: 200 });
        setShowPreview(true);
      };
      reader.readAsDataURL(file);
    };

    // Canvas mouse handlers for dragging design/text
    const onCanvasMouseDown = (e: React.MouseEvent) => {
      const rect = (canvasRef.current as HTMLCanvasElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      // check design hit
      if (designImage) {
        const img = new Image();
        img.src = designImage;
        img.onload = () => {
          const baseW = 200 * designScale;
          const baseH = (img.height / img.width) * baseW;
          const left = designPos.x - baseW / 2;
          const top = designPos.y - baseH / 2;
          if (x >= left && x <= left + baseW && y >= top && y <= top + baseH) {
            draggingRef.current = { type: 'design', offsetX: x - designPos.x, offsetY: y - designPos.y };
            return;
          }
        };
      }
      // check text hit
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && customization.text) {
        ctx.font = `${customization.fontSize}px ${customization.font}`;
        const metrics = ctx.measureText(customization.text);
        const textW = metrics.width;
        const textH = customization.fontSize;
        const left = customization.textPosition.x - textW / 2;
        const top = customization.textPosition.y - textH / 2;
        if (x >= left && x <= left + textW && y >= top && y <= top + textH) {
          draggingRef.current = { type: 'text', offsetX: x - customization.textPosition.x, offsetY: y - customization.textPosition.y };
          return;
        }
      }
    };

    const onCanvasMouseMove = (e: React.MouseEvent) => {
      if (!draggingRef.current.type) return;
      const rect = (canvasRef.current as HTMLCanvasElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (draggingRef.current.type === 'design') {
        setDesignPos({ x: x - draggingRef.current.offsetX, y: y - draggingRef.current.offsetY });
      } else if (draggingRef.current.type === 'text') {
        setCustomization({ ...customization, textPosition: { x: x - draggingRef.current.offsetX, y: y - draggingRef.current.offsetY } });
      }
    };

    const onCanvasMouseUp = () => {
      draggingRef.current = { type: null, offsetX: 0, offsetY: 0 };
    };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={onBack} className="mb-6 hover:bg-purple-100">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Preview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-lg border-2 border-purple-100">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-lg">Live Preview</h3>
              </div>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 md:p-8 flex items-center justify-center">
                    {!showPreview ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                        <div className="text-gray-600">Preview is hidden. Click Preview to see the product with your design.</div>
                        <Button onClick={() => setShowPreview(true)} className="bg-purple-600 text-white">
                          Preview
                        </Button>
                      </div>
                    ) : product.type === 'tshirt' ? (
                      <TShirt360Preview
                        images={(product as any).images360 || []}
                        width={500}
                        height={500}
                        customization={customization}
                        designImage={designImage}
                        designPos={designPos}
                        designScale={designScale}
                        onUpdateDesignPos={(pos) => setDesignPos(pos)}
                        onUpdateTextPos={(pos) => setCustomization({ ...customization, textPosition: pos })}
                      />
                    ) : (
                      <canvas
                        ref={canvasRef}
                        width={500}
                        height={500}
                        onMouseDown={onCanvasMouseDown}
                        onMouseMove={onCanvasMouseMove}
                        onMouseUp={onCanvasMouseUp}
                        onMouseLeave={onCanvasMouseUp}
                        className="max-w-full h-auto border-2 border-gray-300 rounded-lg shadow-md"
                      />
                    )}
                  </div>
            </div>
          </motion.div>

          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
              <h2 className="text-2xl md:text-3xl mb-2 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {product.name}
              </h2>
              <p className="text-2xl md:text-3xl text-purple-600 font-bold">
                ₹{product.basePrice.toFixed(2)}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100 space-y-5">
              {product.customizationOptions.allowText && (
                <div>
                  <Label htmlFor="text" className="text-base font-semibold">Custom Text</Label>
                  <Input
                    id="text"
                    value={customization.text}
                    onChange={(e) =>
                      setCustomization({ ...customization, text: e.target.value })
                    }
                    placeholder="Enter your text"
                    className="mt-2 border-2 focus:border-purple-400"
                  />
                </div>
              )}

              {product.customizationOptions.fonts && product.customizationOptions.allowText && (
                <div>
                  <Label htmlFor="font" className="text-base font-semibold">Font Style</Label>
                  <Select
                    value={customization.font}
                    onValueChange={(value) =>
                      setCustomization({ ...customization, font: value })
                    }
                  >
                    <SelectTrigger id="font" className="mt-2 border-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {product.customizationOptions.fonts?.map((font) => (
                        <SelectItem key={font} value={font}>
                          <span style={{ fontFamily: font }}>{font}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {product.customizationOptions.allowText && (
                <div>
                  <Label htmlFor="fontSize" className="text-base font-semibold">
                    Text Size: <span className="text-purple-600">{customization.fontSize}px</span>
                  </Label>
                  <Slider
                    id="fontSize"
                    min={24}
                    max={72}
                    step={4}
                    value={[customization.fontSize || 48]}
                    onValueChange={(value) =>
                      setCustomization({ ...customization, fontSize: value[0] })
                    }
                    className="mt-3"
                  />
                </div>
              )}

              {product.customizationOptions.colors && (
                <div>
                  <Label htmlFor="color" className="text-base font-semibold">
                    {product.type === 'tshirt' || product.type === 'hoodie' ? 'Product Color' : 'Color'}
                  </Label>
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-3 mt-3">
                    {product.customizationOptions.colors?.map((color) => (
                      <button
                        key={color}
                        onClick={() => setCustomization({ ...customization, color })}
                        className={`aspect-square rounded-xl border-3 transition-all hover:scale-110 ${
                          customization.color === color
                            ? 'border-purple-600 scale-110 shadow-lg'
                            : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {product.customizationOptions.sizes && (
                <div>
                  <Label htmlFor="size" className="text-base font-semibold">Size</Label>
                  <Select
                    value={customization.size}
                    onValueChange={(value) =>
                      setCustomization({ ...customization, size: value })
                    }
                  >
                    <SelectTrigger id="size" className="mt-2 border-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {product.customizationOptions.sizes?.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button
                onClick={handleAddToCart}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg"
                size="lg"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart - ₹{product.basePrice.toFixed(2)}
              </Button>
              <div className="mt-4">
                <Label className="text-sm font-semibold">Upload Design</Label>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="mt-2" />
                <div className="flex items-center gap-3 mt-3">
                  <Label className="text-sm">Design Scale</Label>
                  <input
                    type="range"
                    min={0.3}
                    max={2}
                    step={0.05}
                    value={designScale}
                    onChange={(e) => setDesignScale(Number(e.target.value))}
                  />
                </div>
                <div className="flex gap-2 mt-3">
                  <Button onClick={() => setShowPreview((s) => !s)} variant="ghost">
                    {showPreview ? 'Hide Preview' : 'Preview'}
                  </Button>
                  <Button onClick={() => { setDesignImage(null); }} variant="outline">
                    Remove Design
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}