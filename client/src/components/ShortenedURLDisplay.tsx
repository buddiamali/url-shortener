import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Copy, QrCode } from "lucide-react";

interface ShortenedURLDisplayProps {
  shortUrl: string;
  originalUrl: string;
  shortCode: string;
}

export default function ShortenedURLDisplay({ shortUrl, originalUrl, shortCode }: ShortenedURLDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownloadQR = () => {
    // Download the QR code from the backend
    const qrUrl = `/api/qrcode/${shortCode}`;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `qr-${shortCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const displayUrl = `short.link/${shortCode}`;

  return (
    <Card className="p-6 bg-chart-2/10 border-chart-2/30">
      <div className="space-y-4">
        <p className="text-sm font-medium text-chart-2">✓ Your shortened URL is ready!</p>
        
        <div>
          <p className="text-xs text-muted-foreground mb-2">Original URL</p>
          <p className="text-sm font-mono text-foreground/70 break-all mb-4" data-testid="text-original-url">
            {originalUrl}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-2">Shortened URL</p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 bg-background border border-border rounded-md px-4 py-3">
              <p className="font-mono font-medium text-destructive text-center" data-testid="text-display-url">
                {displayUrl}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="default"
                onClick={handleCopy}
                className="bg-chart-2 hover:bg-chart-2/90 text-white flex-1 sm:flex-initial"
                data-testid="button-copy"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleDownloadQR}
                className="flex-1 sm:flex-initial"
                data-testid="button-qr-download"
              >
                <QrCode className="w-4 h-4 mr-2" />
                QR Code
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Actual link: <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="hover:underline" data-testid="link-shortened">{shortUrl}</a>
          </p>
        </div>
      </div>
    </Card>
  );
}
