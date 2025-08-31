"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { BollingerBandsSettings } from '@/lib/types';

interface BollingerSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: BollingerBandsSettings;
  onSettingsChange: (settings: BollingerBandsSettings) => void;
}

export default function BollingerSettings({ 
  isOpen, 
  onClose, 
  settings, 
  onSettingsChange 
}: BollingerSettingsProps) {
  const [localSettings, setLocalSettings] = useState<BollingerBandsSettings>(settings);

  const handleInputChange = (field: keyof typeof localSettings.inputs, value: any) => {
    const newSettings = {
      ...localSettings,
      inputs: {
        ...localSettings.inputs,
        [field]: value
      }
    };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const handleStyleChange = (
    band: 'basis' | 'upper' | 'lower' | 'backgroundFill',
    field: string,
    value: any
  ) => {
    const newSettings = {
      ...localSettings,
      style: {
        ...localSettings.style,
        [band]: {
          ...localSettings.style[band],
          [field]: value
        }
      }
    };
    setLocalSettings(newSettings);
    onSettingsChange(newSettings);
  };

  const ColorPicker = ({ value, onChange }: { value: string; onChange: (color: string) => void }) => (
    <div className="flex items-center space-x-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
      />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-20 text-xs"
        placeholder="#000000"
      />
    </div>
  );

  const BandStyleControls = ({ 
    band, 
    title, 
    style 
  }: { 
    band: 'basis' | 'upper' | 'lower';
    title: string;
    style: any;
  }) => (
    <div className="space-y-4 p-4 border border-gray-200 rounded-lg">
      <h4 className="font-medium text-gray-900">{title}</h4>
      
      <div className="flex items-center justify-between">
        <Label htmlFor={`${band}-visible`}>Visible</Label>
        <Switch
          id={`${band}-visible`}
          checked={style.visible}
          onCheckedChange={(checked) => handleStyleChange(band, 'visible', checked)}
        />
      </div>

      <div className="space-y-2">
        <Label>Color</Label>
        <ColorPicker
          value={style.color}
          onChange={(color) => handleStyleChange(band, 'color', color)}
        />
      </div>

      <div className="space-y-2">
        <Label>Line Width: {style.lineWidth}px</Label>
        <Slider
          value={[style.lineWidth]}
          onValueChange={([value]) => handleStyleChange(band, 'lineWidth', value)}
          max={5}
          min={1}
          step={1}
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <Label>Line Style</Label>
        <Select
          value={style.lineStyle}
          onValueChange={(value) => handleStyleChange(band, 'lineStyle', value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="solid">Solid</SelectItem>
            <SelectItem value="dashed">Dashed</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bollinger Bands Settings</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="inputs" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="inputs">Inputs</TabsTrigger>
            <TabsTrigger value="style">Style</TabsTrigger>
          </TabsList>

          <TabsContent value="inputs" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="length">Length</Label>
                <Input
                  id="length"
                  type="number"
                  value={localSettings.inputs.length}
                  onChange={(e) => handleInputChange('length', parseInt(e.target.value) || 20)}
                  min={1}
                  max={200}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maType">MA Type</Label>
                <Select value={localSettings.inputs.maType} disabled>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SMA">SMA</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Select value={localSettings.inputs.source} disabled>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="close">Close</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stdDev">StdDev Multiplier</Label>
                <Input
                  id="stdDev"
                  type="number"
                  step="0.1"
                  value={localSettings.inputs.stdDevMultiplier}
                  onChange={(e) => handleInputChange('stdDevMultiplier', parseFloat(e.target.value) || 2)}
                  min={0.1}
                  max={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="offset">Offset</Label>
                <Input
                  id="offset"
                  type="number"
                  value={localSettings.inputs.offset}
                  onChange={(e) => handleInputChange('offset', parseInt(e.target.value) || 0)}
                  min={-50}
                  max={50}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="style" className="space-y-6 mt-6">
            <div className="space-y-6">
              <BandStyleControls
                band="basis"
                title="Basis (Middle Band)"
                style={localSettings.style.basis}
              />

              <BandStyleControls
                band="upper"
                title="Upper Band"
                style={localSettings.style.upper}
              />

              <BandStyleControls
                band="lower"
                title="Lower Band"
                style={localSettings.style.lower}
              />

              <div className="space-y-4 p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900">Background Fill</h4>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="bg-visible">Visible</Label>
                  <Switch
                    id="bg-visible"
                    checked={localSettings.style.backgroundFill.visible}
                    onCheckedChange={(checked) => handleStyleChange('backgroundFill', 'visible', checked)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Opacity: {localSettings.style.backgroundFill.opacity}%</Label>
                  <Slider
                    value={[localSettings.style.backgroundFill.opacity]}
                    onValueChange={([value]) => handleStyleChange('backgroundFill', 'opacity', value)}
                    max={100}
                    min={0}
                    step={5}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end space-x-2 mt-6">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}