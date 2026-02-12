import React, { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Slider } from '@/app/components/ui/slider';
import {
  Sparkles,
  Zap,
  Wind,
  Droplets,
  Flame,
  Eye as EyeIcon
} from 'lucide-react';

interface EffectState {
  blur: number;
  brightness: number;
  contrast: number;
  saturate: number;
  hueRotate: number;
  opacity: number;
  shadow: boolean;
  shadowColor: string;
  shadowBlur: number;
  glow: boolean;
  glowColor: string;
  glowSize: number;
}

export const EffectsEditor: React.FC = () => {
  const [effects, setEffects] = useState<EffectState>({
    blur: 0,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    hueRotate: 0,
    opacity: 100,
    shadow: false,
    shadowColor: '#000000',
    shadowBlur: 10,
    glow: false,
    glowColor: '#00FF00',
    glowSize: 10
  });

  const [previewText] = useState('Sample Text');

  const updateEffect = (key: keyof EffectState, value: any) => {
    setEffects(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const getFilterStyle = (): React.CSSProperties => {
    return {
      filter: `blur(${effects.blur}px) brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturate}%) hue-rotate(${effects.hueRotate}deg)`,
      opacity: effects.opacity / 100
    };
  };

  const getPresetEffects = () => {
    const presets: Record<string, Partial<EffectState>> = {
      vintage: {
        blur: 0,
        brightness: 85,
        contrast: 110,
        saturate: 60,
        hueRotate: 15,
        glow: false
      },
      neon: {
        blur: 0,
        brightness: 120,
        contrast: 150,
        saturate: 200,
        hueRotate: 0,
        glow: true,
        glowColor: '#00FF00',
        glowSize: 15
      },
      bold: {
        blur: 0,
        brightness: 100,
        contrast: 180,
        saturate: 150,
        hueRotate: 0,
        shadow: true
      },
      soft: {
        blur: 2,
        brightness: 110,
        contrast: 80,
        saturate: 120,
        hueRotate: 0
      },
      dark: {
        blur: 0,
        brightness: 70,
        contrast: 120,
        saturate: 100,
        hueRotate: 0,
        shadow: true,
        shadowColor: '#000000'
      },
      vibrant: {
        blur: 0,
        brightness: 110,
        contrast: 140,
        saturate: 200,
        hueRotate: 0,
        glow: true
      }
    };

    return presets;
  };

  const applyPreset = (presetName: string) => {
    const presets = getPresetEffects();
    if (presets[presetName]) {
      setEffects(prev => ({
        ...prev,
        ...presets[presetName]
      }));
    }
  };

  const resetEffects = () => {
    setEffects({
      blur: 0,
      brightness: 100,
      contrast: 100,
      saturate: 100,
      hueRotate: 0,
      opacity: 100,
      shadow: false,
      shadowColor: '#000000',
      shadowBlur: 10,
      glow: false,
      glowColor: '#00FF00',
      glowSize: 10
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">Effects Editor</h2>

        {/* Preview */}
        <div className="mb-6 p-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg">
          <div
            style={{
              ...getFilterStyle(),
              textShadow: effects.shadow ? `0 0 ${effects.shadowBlur}px ${effects.shadowColor}` : 'none',
              textDecoration: effects.glow ? 'none' : 'none',
              WebkitTextStroke: effects.glow ? `0.5px ${effects.glowColor}` : 'none',
              filter: `blur(${effects.blur}px) brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturate}%) hue-rotate(${effects.hueRotate}deg) ${
                effects.glow ? `drop-shadow(0 0 ${effects.glowSize}px ${effects.glowColor})` : ''
              }`
            } as any}
            className="text-center"
          >
            <p className="text-5xl font-bold text-gray-800">{previewText}</p>
          </div>
        </div>

        {/* Preset Effects */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Preset Effects
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {Object.keys(getPresetEffects()).map(presetName => (
              <Button
                key={presetName}
                onClick={() => applyPreset(presetName)}
                variant="outline"
                className="capitalize"
              >
                {presetName}
              </Button>
            ))}
          </div>
        </div>

        {/* Color & Shadow Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Shadow */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="shadow"
                checked={effects.shadow}
                onChange={(e) => updateEffect('shadow', e.target.checked)}
                className="rounded"
              />
              <label htmlFor="shadow" className="font-medium flex items-center gap-2">
                <Droplets className="w-4 h-4" />
                Text Shadow
              </label>
            </div>

            {effects.shadow && (
              <div className="space-y-3 ml-6">
                <div>
                  <label className="text-sm text-gray-600">Shadow Color</label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      value={effects.shadowColor}
                      onChange={(e) => updateEffect('shadowColor', e.target.value)}
                      className="w-10 h-8 cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      value={effects.shadowColor}
                      onChange={(e) => updateEffect('shadowColor', e.target.value)}
                      className="flex-1 px-2 border rounded text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-600">Shadow Blur ({effects.shadowBlur}px)</label>
                  <Slider
                    value={[effects.shadowBlur]}
                    onValueChange={(value) => updateEffect('shadowBlur', value[0])}
                    min={0}
                    max={50}
                    step={1}
                    className="mt-2"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Glow */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="glow"
                checked={effects.glow}
                onChange={(e) => updateEffect('glow', e.target.checked)}
                className="rounded"
              />
              <label htmlFor="glow" className="font-medium flex items-center gap-2">
                <Flame className="w-4 h-4" />
                Glow Effect
              </label>
            </div>

            {effects.glow && (
              <div className="space-y-3 ml-6">
                <div>
                  <label className="text-sm text-gray-600">Glow Color</label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      value={effects.glowColor}
                      onChange={(e) => updateEffect('glowColor', e.target.value)}
                      className="w-10 h-8 cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      value={effects.glowColor}
                      onChange={(e) => updateEffect('glowColor', e.target.value)}
                      className="flex-1 px-2 border rounded text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-600">Glow Size ({effects.glowSize}px)</label>
                  <Slider
                    value={[effects.glowSize]}
                    onValueChange={(value) => updateEffect('glowSize', value[0])}
                    min={0}
                    max={40}
                    step={1}
                    className="mt-2"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Filters
          </h3>

          <div className="space-y-3">
            {/* Blur */}
            <div>
              <label className="text-sm text-gray-600 flex items-center gap-2">
                <Wind className="w-4 h-4" />
                Blur ({effects.blur}px)
              </label>
              <Slider
                value={[effects.blur]}
                onValueChange={(value) => updateEffect('blur', value[0])}
                min={0}
                max={20}
                step={1}
                className="mt-2"
              />
            </div>

            {/* Brightness */}
            <div>
              <label className="text-sm text-gray-600 flex items-center gap-2">
                <EyeIcon className="w-4 h-4" />
                Brightness ({effects.brightness}%)
              </label>
              <Slider
                value={[effects.brightness]}
                onValueChange={(value) => updateEffect('brightness', value[0])}
                min={0}
                max={200}
                step={5}
                className="mt-2"
              />
            </div>

            {/* Contrast */}
            <div>
              <label className="text-sm text-gray-600">Contrast ({effects.contrast}%)</label>
              <Slider
                value={[effects.contrast]}
                onValueChange={(value) => updateEffect('contrast', value[0])}
                min={0}
                max={200}
                step={5}
                className="mt-2"
              />
            </div>

            {/* Saturation */}
            <div>
              <label className="text-sm text-gray-600">Saturation ({effects.saturate}%)</label>
              <Slider
                value={[effects.saturate]}
                onValueChange={(value) => updateEffect('saturate', value[0])}
                min={0}
                max={300}
                step={5}
                className="mt-2"
              />
            </div>

            {/* Hue Rotation */}
            <div>
              <label className="text-sm text-gray-600">Hue Rotation ({effects.hueRotate}°)</label>
              <Slider
                value={[effects.hueRotate]}
                onValueChange={(value) => updateEffect('hueRotate', value[0])}
                min={0}
                max={360}
                step={5}
                className="mt-2"
              />
            </div>

            {/* Opacity */}
            <div>
              <label className="text-sm text-gray-600">Opacity ({effects.opacity}%)</label>
              <Slider
                value={[effects.opacity]}
                onValueChange={(value) => updateEffect('opacity', value[0])}
                min={0}
                max={100}
                step={5}
                className="mt-2"
              />
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <Button
          onClick={resetEffects}
          variant="outline"
          className="w-full mt-6"
        >
          Reset All Effects
        </Button>
      </Card>

      {/* Export Code */}
      <Card className="p-4 bg-gray-900 text-gray-100">
        <h3 className="font-semibold mb-2">CSS Filter Code</h3>
        <pre className="text-xs overflow-x-auto p-3 bg-black rounded">
{`filter: blur(${effects.blur}px) brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturate}%) hue-rotate(${effects.hueRotate}deg)${
  effects.glow ? ` drop-shadow(0 0 ${effects.glowSize}px ${effects.glowColor})` : ''
};
${effects.shadow ? `text-shadow: 0 0 ${effects.shadowBlur}px ${effects.shadowColor};` : ''}
opacity: ${effects.opacity / 100};`}
        </pre>
      </Card>
    </div>
  );
};

export default EffectsEditor;
