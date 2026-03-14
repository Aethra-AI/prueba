import React from 'react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe, QrCode } from "lucide-react";

interface WhatsAppModeSelectorProps {
  currentMode: 'web' | 'api';
  onModeChange: (mode: 'web' | 'api') => void;
  disabled?: boolean;
}

export function WhatsAppModeSelector({ currentMode, onModeChange, disabled }: WhatsAppModeSelectorProps) {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-lg">Seleccionar Modo de WhatsApp</CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={currentMode}
          onValueChange={(value: 'web' | 'api') => onModeChange(value)}
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          disabled={disabled}
        >
          <Label
            htmlFor="mode-web"
            className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground ${
              currentMode === 'web' ? 'border-primary' : ''
            }`}
          >
            <QrCode className="mb-3 h-6 w-6" />
            <span>WhatsApp Web</span>
            <RadioGroupItem value="web" id="mode-web" className="sr-only" disabled={disabled} />
          </Label>
          <Label
            htmlFor="mode-api"
            className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground ${
              currentMode === 'api' ? 'border-primary' : ''
            }`}
          >
            <Globe className="mb-3 h-6 w-6" />
            <span>WhatsApp API Oficial</span>
            <RadioGroupItem value="api" id="mode-api" className="sr-only" disabled={disabled} />
          </Label>
        </RadioGroup>
      </CardContent>
    </Card>
  );
}
