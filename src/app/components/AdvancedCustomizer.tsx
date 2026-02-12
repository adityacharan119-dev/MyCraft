import React, { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Slider } from '@/app/components/ui/slider';
import {
  Type,
  Palette,
  Layers,
  Sparkles,
  Grid3x3,
  RotateCcw,
  Download,
  Eye
} from 'lucide-react';

interface Layer {
  id: string;
  type: 'text' | 'shape' | 'image' | 'pattern';
  content: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  opacity: number;
  color?: string;
  zIndex: number;
}

interface CustomizationState {
  baseColor: string;
  layers: Layer[];
  gridSize: number;
  showGrid: boolean;
}

export const AdvancedCustomizer: React.FC = () => {
  const [state, setState] = useState<CustomizationState>({
    baseColor: '#FFFFFF',
    layers: [],
    gridSize: 20,
    showGrid: true
  });

  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  // Text editing tools
  const addTextLayer = () => {
    const newLayer: Layer = {
      id: `text-${Date.now()}`,
      type: 'text',
      content: 'Add Text',
      x: 50,
      y: 50,
      rotation: 0,
      scale: 1,
      opacity: 1,
      color: '#000000',
      zIndex: state.layers.length
    };
    setState(prev => ({
      ...prev,
      layers: [...prev.layers, newLayer]
    }));
    setSelectedLayer(newLayer.id);
  };

  // Shape tools
  const addShape = (shapeType: string) => {
    const newLayer: Layer = {
      id: `shape-${Date.now()}`,
      type: 'shape',
      content: shapeType, // 'circle', 'rectangle', 'triangle'
      x: 50,
      y: 50,
      rotation: 0,
      scale: 1,
      opacity: 1,
      color: '#FF6B6B',
      zIndex: state.layers.length
    };
    setState(prev => ({
      ...prev,
      layers: [...prev.layers, newLayer]
    }));
    setSelectedLayer(newLayer.id);
  };

  // Pattern tools
  const addPattern = (patternType: string) => {
    const patterns: Record<string, string> = {
      dots: '••••••••••',
      stripes: '||||||||||||',
      grid: '░░░░░░░░░░',
      waves: '∿∿∿∿∿∿∿∿∿'
    };

    const newLayer: Layer = {
      id: `pattern-${Date.now()}`,
      type: 'pattern',
      content: patterns[patternType] || patternType,
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      opacity: 0.5,
      color: '#CCCCCC',
      zIndex: 0
    };
    setState(prev => ({
      ...prev,
      layers: [...prev.layers, newLayer]
    }));
  };

  // Update selected layer
  const updateSelectedLayer = (updates: Partial<Layer>) => {
    if (!selectedLayer) return;

    setState(prev => ({
      ...prev,
      layers: prev.layers.map(layer =>
        layer.id === selectedLayer ? { ...layer, ...updates } : layer
      )
    }));
  };

  // Delete layer
  const deleteLayer = (id: string) => {
    setState(prev => ({
      ...prev,
      layers: prev.layers.filter(layer => layer.id !== id)
    }));
    if (selectedLayer === id) {
      setSelectedLayer(null);
    }
  };

  // Duplicate layer
  const duplicateLayer = (id: string) => {
    const layerToDuplicate = state.layers.find(l => l.id === id);
    if (!layerToDuplicate) return;

    const duplicated: Layer = {
      ...layerToDuplicate,
      id: `${layerToDuplicate.type}-${Date.now()}`,
      x: layerToDuplicate.x + 10,
      y: layerToDuplicate.y + 10,
      zIndex: state.layers.length
    };

    setState(prev => ({
      ...prev,
      layers: [...prev.layers, duplicated]
    }));
    setSelectedLayer(duplicated.id);
  };

  // Reset design
  const resetDesign = () => {
    setState({
      baseColor: '#FFFFFF',
      layers: [],
      gridSize: 20,
      showGrid: true
    });
    setSelectedLayer(null);
  };

  // Export design
  const exportDesign = () => {
    const designData = JSON.stringify(state, null, 2);
    const blob = new Blob([designData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `design-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedLayerData = state.layers.find(l => l.id === selectedLayer);

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <Card className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Canvas Area */}
          <div className="lg:col-span-2">
            <div className="bg-gray-100 border-2 border-gray-300 rounded-lg p-4 h-[500px] relative overflow-hidden">
              {!previewMode && state.showGrid && (
                <svg className="absolute inset-0 w-full h-full opacity-10">
                  <defs>
                    <pattern id="grid" width={state.gridSize} height={state.gridSize} patternUnits="userSpaceOnUse">
                      <path d={`M ${state.gridSize} 0 L 0 0 0 ${state.gridSize}`} fill="none" stroke="gray" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              )}

              {/* Canvas */}
              <div
                className="relative w-full h-full"
                style={{
                  backgroundColor: state.baseColor,
                  cursor: previewMode ? 'default' : 'crosshair'
                }}
              >
                {/* Layers */}
                {state.layers.map(layer => (
                  <div
                    key={layer.id}
                    className={`absolute cursor-move select-none ${
                      selectedLayer === layer.id && !previewMode ? 'ring-2 ring-blue-500' : ''
                    }`}
                    style={{
                      left: `${layer.x}px`,
                      top: `${layer.y}px`,
                      transform: `rotate(${layer.rotation}deg) scale(${layer.scale})`,
                      opacity: layer.opacity,
                      zIndex: layer.zIndex,
                      pointerEvents: previewMode ? 'none' : 'auto'
                    }}
                    onClick={() => !previewMode && setSelectedLayer(layer.id)}
                  >
                    {layer.type === 'text' && (
                      <span
                        style={{
                          color: layer.color,
                          fontSize: '24px',
                          fontWeight: 'bold',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {layer.content}
                      </span>
                    )}
                    {layer.type === 'shape' && (
                      <div
                        style={{
                          width: '80px',
                          height: '80px',
                          backgroundColor: layer.color,
                          borderRadius:
                            layer.content === 'circle'
                              ? '50%'
                              : layer.content === 'triangle'
                              ? '0'
                              : '8px',
                          clipPath:
                            layer.content === 'triangle'
                              ? 'polygon(50% 0%, 0% 100%, 100% 100%)'
                              : 'none'
                        }}
                      />
                    )}
                    {layer.type === 'pattern' && (
                      <div
                        style={{
                          color: layer.color,
                          fontSize: '20px',
                          fontWeight: 'bold',
                          letterSpacing: '2px'
                        }}
                      >
                        {layer.content}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Toggle */}
            <div className="mt-4 flex justify-between">
              <Button
                variant={previewMode ? 'default' : 'outline'}
                onClick={() => setPreviewMode(!previewMode)}
                className="gap-2"
              >
                <Eye className="w-4 h-4" />
                {previewMode ? 'Editing Mode' : 'Preview Mode'}
              </Button>
            </div>
          </div>

          {/* Tools Panel */}
          <div className="space-y-4">
            <Tabs defaultValue="layers" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="layers">Layers</TabsTrigger>
                <TabsTrigger value="properties">Properties</TabsTrigger>
              </TabsList>

              {/* Layers Tab */}
              <TabsContent value="layers" className="space-y-3 mt-4">
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {state.layers.length === 0 ? (
                    <p className="text-sm text-gray-500">No layers yet. Add elements below.</p>
                  ) : (
                    state.layers.map(layer => (
                      <div
                        key={layer.id}
                        className={`p-2 rounded border-2 cursor-pointer transition ${
                          selectedLayer === layer.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedLayer(layer.id)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{layer.type.toUpperCase()}</span>
                          <div className="flex gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6"
                              onClick={() => duplicateLayer(layer.id)}
                            >
                              +
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6"
                              onClick={() => deleteLayer(layer.id)}
                            >
                              ×
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 truncate">{layer.content}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Tools */}
                <div className="space-y-2 pt-3 border-t">
                  <p className="text-sm font-semibold">Add Elements</p>
                  
                  <Button
                    onClick={addTextLayer}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2"
                  >
                    <Type className="w-4 h-4" />
                    Add Text
                  </Button>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-gray-600">Shapes</p>
                    <div className="grid grid-cols-3 gap-1">
                      <Button
                        onClick={() => addShape('circle')}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        ●
                      </Button>
                      <Button
                        onClick={() => addShape('rectangle')}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        ■
                      </Button>
                      <Button
                        onClick={() => addShape('triangle')}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        ▲
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-gray-600">Patterns</p>
                    <div className="grid grid-cols-2 gap-1">
                      <Button
                        onClick={() => addPattern('dots')}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        Dots
                      </Button>
                      <Button
                        onClick={() => addPattern('stripes')}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                      >
                        Stripes
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Properties Tab */}
              <TabsContent value="properties" className="space-y-4 mt-4">
                {!selectedLayerData ? (
                  <div>
                    <p className="text-sm text-gray-500 mb-4">Select a layer to edit properties.</p>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium">Background Color</label>
                        <div className="flex gap-2 mt-2">
                          <Input
                            type="color"
                            value={state.baseColor}
                            onChange={(e) =>
                              setState(prev => ({ ...prev, baseColor: e.target.value }))
                            }
                            className="w-12 h-10 cursor-pointer"
                          />
                          <Input
                            type="text"
                            value={state.baseColor}
                            onChange={(e) =>
                              setState(prev => ({ ...prev, baseColor: e.target.value }))
                            }
                            className="flex-1"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="showGrid"
                          checked={state.showGrid}
                          onChange={(e) =>
                            setState(prev => ({ ...prev, showGrid: e.target.checked }))
                          }
                          className="rounded"
                        />
                        <label htmlFor="showGrid" className="text-sm">
                          Show Grid
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Position */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Position</label>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-gray-600">X</label>
                          <Input
                            type="number"
                            value={selectedLayerData.x}
                            onChange={(e) =>
                              updateSelectedLayer({ x: parseInt(e.target.value) || 0 })
                            }
                            className="text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600">Y</label>
                          <Input
                            type="number"
                            value={selectedLayerData.y}
                            onChange={(e) =>
                              updateSelectedLayer({ y: parseInt(e.target.value) || 0 })
                            }
                            className="text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Rotation */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Rotation ({selectedLayerData.rotation}°)</label>
                      <Slider
                        value={[selectedLayerData.rotation]}
                        onValueChange={(value) =>
                          updateSelectedLayer({ rotation: value[0] })
                        }
                        min={0}
                        max={360}
                        step={1}
                      />
                    </div>

                    {/* Scale */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Scale ({(selectedLayerData.scale * 100).toFixed(0)}%)</label>
                      <Slider
                        value={[selectedLayerData.scale]}
                        onValueChange={(value) =>
                          updateSelectedLayer({ scale: value[0] })
                        }
                        min={0.1}
                        max={3}
                        step={0.1}
                      />
                    </div>

                    {/* Opacity */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Opacity ({(selectedLayerData.opacity * 100).toFixed(0)}%)</label>
                      <Slider
                        value={[selectedLayerData.opacity]}
                        onValueChange={(value) =>
                          updateSelectedLayer({ opacity: value[0] })
                        }
                        min={0}
                        max={1}
                        step={0.1}
                      />
                    </div>

                    {/* Color */}
                    {selectedLayerData.color && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Color</label>
                        <div className="flex gap-2">
                          <Input
                            type="color"
                            value={selectedLayerData.color}
                            onChange={(e) =>
                              updateSelectedLayer({ color: e.target.value })
                            }
                            className="w-12 h-10 cursor-pointer"
                          />
                          <Input
                            type="text"
                            value={selectedLayerData.color}
                            onChange={(e) =>
                              updateSelectedLayer({ color: e.target.value })
                            }
                            className="flex-1"
                          />
                        </div>
                      </div>
                    )}

                    {/* Text Content */}
                    {selectedLayerData.type === 'text' && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Text Content</label>
                        <Input
                          type="text"
                          value={selectedLayerData.content}
                          onChange={(e) =>
                            updateSelectedLayer({ content: e.target.value })
                          }
                        />
                      </div>
                    )}

                    {/* Delete Button */}
                    <Button
                      onClick={() => deleteLayer(selectedLayerData.id)}
                      variant="destructive"
                      className="w-full"
                    >
                      Delete Layer
                    </Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="space-y-2 pt-4 border-t">
              <Button
                onClick={exportDesign}
                variant="outline"
                className="w-full justify-start gap-2"
              >
                <Download className="w-4 h-4" />
                Export Design
              </Button>
              <Button
                onClick={resetDesign}
                variant="outline"
                className="w-full justify-start gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdvancedCustomizer;
