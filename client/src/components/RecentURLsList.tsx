import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Copy, Clock, QrCode } from "lucide-react";

export interface ShortenedURL {
  id: string;
  shortUrl: string;
  originalUrl: string;
  createdAt: Date;
}

interface RecentURLsListProps {
  urls: ShortenedURL[];
}

export default function RecentURLsList({ urls }: RecentURLsListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownloadQR = (shortCode: string) => {
    const qrUrl = `/api/qrcode/${shortCode}`;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `qr-${shortCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (urls.length === 0) {
    return (
      <Card className="p-8 text-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Clock className="w-12 h-12 opacity-50" />
          <p className="text-sm">Your shortened URLs will appear here</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground">Recent URLs</h3>
      <div className="space-y-2">
        {urls.map((item) => {
          const shortCode = item.shortUrl.split('/').pop() || '';
          const displayUrl = `short.link/${shortCode}`;
          
          return (
            <Card key={item.id} className="p-4 hover-elevate transition-colors" data-testid={`card-url-${item.id}`}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono font-medium text-destructive" data-testid={`text-display-${item.id}`}>
                      {displayUrl}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate" data-testid={`text-original-${item.id}`}>
                    {item.originalUrl}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleCopy(item.shortUrl, item.id)}
                    data-testid={`button-copy-${item.id}`}
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDownloadQR(shortCode)}
                    data-testid={`button-qr-${item.id}`}
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
