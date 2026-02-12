import React, { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Slider } from '@/app/components/ui/slider';
import { Layers } from 'lucide-react';

interface BlendingState {
  blendMode: string;
  opacity: number;
  foregroundColor: string;
  backgroundColor: string;
}

export const LayerBlendingEditor: React.FC = () => {
  const [blending, setBlending] = useState<BlendingState>({
    blendMode: 'normal',
    opacity: 100,
    foregroundColor: '#FF6B6B',
    backgroundColor: '#FFFFFF'
  });

  const blendModes = [
    'normal',
    'multiply',
    'screen',
    'overlay',
    'darken',
    'lighten',
    'color-dodge',
    'color-burn',
    'hard-light',
    'soft-light',
    'difference',
    'exclusion',
    'hue',
    'saturation',
    'color',
    'luminosity'
  ];

  const getPreviewStyle = (): React.CSSProperties => {
    return {
      backgroundColor: blending.backgroundColor,
      backgroundImage: `linear-gradient(${blending.blendMode === 'screen' ? '135deg' : '45deg'}, ${blending.foregroundColor}, ${blending.foregroundColor})`,
      backgroundBlendMode: blending.blendMode as any,
      opacity: blending.opacity / 100,
      height: '200px'
    };
  };

  const blendModeDescriptions: Record<string, string> = {
    normal: 'Default blending mode',
    multiply: 'Multiplies colors. Darker result.',
    screen: 'Inverts, multiplies, inverts. Lighter result.',
    overlay: 'Combines multiply and screen. Increases contrast.',
    darken: 'Shows the darker color.',
    lighten: 'Shows the lighter color.',
    'color-dodge': 'Brightens by decreasing contrast.',
    'color-burn': 'Darkens by increasing contrast.',
    'hard-light': 'Harsh overlay effect.',
    'soft-light': 'Subtle overlay effect.',
    difference: 'Subtracts colors.',
    exclusion: 'Similar to difference but lower contrast.',
    hue: 'Uses hue of blend color.',
    saturation: 'Uses saturation of blend color.',
    color: 'Uses hue and saturation of blend color.',
    luminosity: 'Uses luminosity of blend color.'
  };

  const presetCombos = [
    {
      name: 'Fire',
      blendMode: 'screen',
      fg: '#FF4500',
      bg: '#000000',
      opacity: 80
    },
    {
      name: 'Neon',
      blendMode: 'screen',
      fg: '#00FF00',
      bg: '#000000',
      opacity: 100
    },
    {
      name: 'Shadow',
      blendMode: 'multiply',
      fg: '#000000',
      bg: '#CCCCCC',
      opacity: 60
    },
    {
      name: 'Dream',
      blendMode: 'soft-light',
      fg: '#9370DB',
      bg: '#E6E6FA',
      opacity: 80
    },
    {
      name: 'Vintage',
      blendMode: 'multiply',
      fg: '#8B7355',
      bg: '#F5DEB3',
      opacity: 50
    },
    {
      name: 'Frost',
      blendMode: 'lighten',
      fg: '#B0E0E6',
      bg: '#FFFFFF',
      opacity: 70
    }
  ];

  const applyPreset = (preset: any) => {
    setBlending({
      blendMode: preset.blendMode,
      foregroundColor: preset.fg,
      backgroundColor: preset.bg,
      opacity: preset.opacity
    });
  };

  const updateBlending = (key: keyof BlendingState, value: any) => {
    setBlending(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Layers className="w-6 h-6" />
          Layer Blending Modes
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Preview */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-600 mb-2">Preview</h3>
              <div
                className="rounded-lg border-2 border-gray-200 overflow-hidden transition-all duration-300"
                style={getPreviewStyle()}
              />
            </div>

            {/* Blend Modes Grid */}
            <div>
              <h3 className="text-sm font-semibold text-gray-600 mb-3">Blend Modes</h3>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2 max-h-[400px] overflow-y-auto">
                {blendModes.map(mode => (
                  <Button
                    key={mode}
                    variant={blending.blendMode === mode ? 'default' : 'outline'}
                    onClick={() => updateBlending('blendMode', mode)}
                    className="capitalize text-xs h-auto py-2"
                    title={blendModeDescriptions[mode]}
                  >
                    {mode.replace('-', ' ')}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold mb-3">Presets</h3>
              <div className="grid grid-cols-2 gap-2">
                {presetCombos.map(preset => (
                  <Button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    variant="outline"
                    className="text-xs"
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-semibold mb-3">Colors</h3>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-600">Foreground Color</label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      value={blending.foregroundColor}
                      onChange={(e) => updateBlending('foregroundColor', e.target.value)}
                      className="w-10 h-8 cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      value={blending.foregroundColor}
                      onChange={(e) => updateBlending('foregroundColor', e.target.value)}
                      className="flex-1 px-2 border rounded text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-600">Background Color</label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      value={blending.backgroundColor}
                      onChange={(e) => updateBlending('backgroundColor', e.target.value)}
                      className="w-10 h-8 cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      value={blending.backgroundColor}
                      onChange={(e) => updateBlending('backgroundColor', e.target.value)}
                      className="flex-1 px-2 border rounded text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-600">Opacity ({blending.opacity}%)</label>
                  <Slider
                    value={[blending.opacity]}
                    onValueChange={(value) => updateBlending('opacity', value[0])}
                    min={0}
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Mode Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Blend Mode Reference</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blendModes.slice(0, 8).map(mode => (
            <div key={mode} className="space-y-1">
              <h4 className="font-medium capitalize">{mode.replace('-', ' ')}</h4>
              <p className="text-sm text-gray-600">{blendModeDescriptions[mode]}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* CSS Code */}
      <Card className="p-4 bg-gray-900 text-gray-100">
        <h3 className="font-semibold mb-2">CSS Code</h3>
        <pre className="text-xs overflow-x-auto p-3 bg-black rounded">
{`/* Apply blend mode to an element */
.blend-layer {
  mix-blend-mode: ${blending.blendMode};
  opacity: ${blending.opacity / 100};
  background-color: ${blending.foregroundColor};
}

/* Or use on a container */
.blend-container {
  background: ${blending.backgroundColor};
}

.blend-container > * {
  mix-blend-mode: ${blending.blendMode};
  opacity: ${blending.opacity / 100};
}`}
        </pre>
      </Card>
    </div>
  );
};

export default LayerBlendingEditor;
