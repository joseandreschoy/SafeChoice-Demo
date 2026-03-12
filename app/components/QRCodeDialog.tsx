'use client';

import { QRCodeSVG } from "qrcode.react";
import { QrCode, Download, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import type { Dermatologist } from "../lib/types";

interface QRCodeDialogProps {
  dermatologist: Dermatologist;
}

export function QRCodeDialog({ dermatologist }: QRCodeDialogProps) {
  const landingUrl = typeof window !== 'undefined' ? `${window.location.origin}/dr/${dermatologist.id}` : '';

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');

      const downloadLink = document.createElement('a');
      downloadLink.download = `qr-code-${dermatologist.id}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <QrCode className="w-4 h-4 mr-2" />
          View QR Code
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] sm:max-w-md md:max-w-lg">
        <DialogHeader className="!text-center">
          <DialogTitle className="!text-center">QR Code for {dermatologist.name}</DialogTitle>
          <DialogDescription className="!text-center">
            Share this QR code with patients to direct them to your personalized landing page
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col items-center justify-center w-full space-y-6 py-4">
          {/* QR Code Container - Centered */}
          <div className="flex items-center justify-center w-full">
            <div className="inline-block p-6 bg-white dark:bg-white border-2 border-gray-200 dark:border-gray-300 rounded-xl shadow-lg">
              <QRCodeSVG
                id="qr-code-svg"
                value={landingUrl}
                size={220}
                level="H"
                includeMargin={false}
              />
            </div>
          </div>

          {/* URL Display - Centered */}
          <div className="w-full max-w-full">
            <div className="p-4 bg-muted rounded-lg border border-border">
              <p className="text-xs text-muted-foreground mb-2 text-center font-medium">
                Landing Page URL
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
                <code className="text-xs sm:text-sm font-mono text-foreground px-2 py-1 bg-background rounded w-full sm:flex-1 text-center sm:text-left break-all">
                  {landingUrl}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(landingUrl);
                  }}
                  className="w-full sm:w-auto flex-shrink-0"
                >
                  Copy
                </Button>
              </div>
            </div>
          </div>

          {/* Action Buttons - Centered */}
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button onClick={downloadQRCode} className="flex-1 w-full" size="lg">
              <Download className="w-4 h-4 mr-2" />
              Download QR Code
            </Button>
            <Button variant="outline" size="lg" asChild className="flex-1 w-full">
              <a href={landingUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center">
                <ExternalLink className="w-4 h-4 mr-2" />
                Open
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
