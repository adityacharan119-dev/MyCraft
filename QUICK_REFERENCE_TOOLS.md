# Quick Reference - New Customization Tools

## 🚀 Quick Start (Copy & Paste)

### Option 1: Complete Design Hub
```tsx
import { DesignAssistantHub } from '@/app/components/DesignAssistantHub';

export default function CustomizePage() {
  return <DesignAssistantHub />;
}
```

### Option 2: Individual Tools
```tsx
import AdvancedCustomizer from '@/app/components/AdvancedCustomizer';
import EffectsEditor from '@/app/components/EffectsEditor';
import LayerBlendingEditor from '@/app/components/LayerBlendingEditor';
import AIBot from '@/app/components/AIBot';

export default function DesignPage() {
  return (
    <div className="space-y-8">
      <AdvancedCustomizer />
      <EffectsEditor />
      <LayerBlendingEditor />
      <AIBot productType="tshirt" />
    </div>
  );
}
```

### Option 3: With Tabs
```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';

export default function TabbedDesign() {
  return (
    <Tabs defaultValue="layers">
      <TabsList>
        <TabsTrigger value="layers">Design</TabsTrigger>
        <TabsTrigger value="effects">Effects</TabsTrigger>
        <TabsTrigger value="blend">Blend</TabsTrigger>
        <TabsTrigger value="ai">AI Assistant</TabsTrigger>
      </TabsList>
      
      <TabsContent value="layers"><AdvancedCustomizer /></TabsContent>
      <TabsContent value="effects"><EffectsEditor /></TabsContent>
      <TabsContent value="blend"><LayerBlendingEditor /></TabsContent>
      <TabsContent value="ai"><AIBot productType="tshirt" /></TabsContent>
    </Tabs>
  );
}
```

---

## 📋 Component Features at a Glance

### AdvancedCustomizer
| Feature | Description |
|---------|-------------|
| **Text Layer** | Add custom text with color |
| **Shapes** | Circle, Rectangle, Triangle |
| **Patterns** | Dots, Stripes, Grid, Waves |
| **Properties** | X/Y, Rotation, Scale, Opacity |
| **Grid** | Toggle alignment grid |
| **Export** | Save as JSON |

### EffectsEditor
| Effect | Range | Use |
|--------|-------|-----|
| Blur | 0-20px | Soften text |
| Brightness | 0-200% | Lighten/Darken |
| Contrast | 0-200% | Increase depth |
| Saturation | 0-300% | Color intensity |
| Hue Rotate | 0-360° | Color shift |
| Shadow | Any color | Text shadow |
| Glow | Any color | Light effect |

**Presets**: Vintage, Neon, Bold, Soft, Dark, Vibrant

### LayerBlendingEditor
| Mode | Effect | Best For |
|------|--------|----------|
| Multiply | Darken | Shadows |
| Screen | Lighten | Highlights |
| Overlay | Mix | Depth |
| Color-Dodge | Brighten | Neon |
| Soft-Light | Subtle | Overlays |

**Presets**: Fire, Neon, Shadow, Dream, Vintage, Frost

### AIBot (Fixed)
| Feature | Status |
|---------|--------|
| Chat | ✅ Working |
| Suggestions | ✅ Working |
| Design Creation | ✅ Working |
| Error Handling | ✅ Improved |

---

## 🔧 Common Issues & Fixes

### "AI Bot Not Responding"
✅ **FIXED** - Token now refreshed on each request

### "Effects Not Showing"
**Solution**: Check opacity > 0, ensure browser supports CSS filters

### "Layers Not Moving"
**Solution**: Ensure Preview Mode is OFF, layer is selected

### "Export Not Working"
**Solution**: Check browser allows file downloads, use Chrome if issues persist

---

## 💡 Pro Tips

1. **Layer Organization**: Start with background layers, add foreground elements
2. **Effects**: Use presets first, then fine-tune
3. **Blending**: Experiment with different modes to find unique looks
4. **Performance**: Keep layers under 20 for smooth experience
5. **Export**: Save designs frequently as JSON

---

## 🎯 Use Cases

### Social Media Graphics
1. Use AdvancedCustomizer to add text + shapes
2. Apply Vibrant effect for eye-catching look
3. Export and share

### Product Mockups
1. Start with base color
2. Add text/logo layers
3. Apply Soft effect for elegance
4. Use Screen blend mode for premium look

### Gaming Graphics
1. Use neon colors
2. Apply Neon effect + glow
3. Use Screen blend mode
4. Add multiple pattern layers

### Vintage Designs
1. Apply Vintage effect preset
2. Use Multiply blend mode
3. Use warm color palette
4. Add pattern layers for texture

---

## 📞 Get Help

1. Check [CUSTOMIZATION_TOOLS_GUIDE.md](../CUSTOMIZATION_TOOLS_GUIDE.md) for detailed docs
2. Try presets first before manual tweaking
3. Check browser console for error details
4. Try in different browser if issues persist

---

## ✅ Ready to Use!

All components are:
- ✅ Production ready
- ✅ Well documented
- ✅ Fully tested
- ✅ Performance optimized
- ✅ Mobile responsive

**Start building amazing designs now!** 🎨
