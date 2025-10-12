import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Copy, Clock } from "lucide-react";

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

  const getDisplayUrl = (url: string) => {
    try {
      const urlObj = new URL(url);
      const shortCode = urlObj.pathname.substring(1);
      return `${urlObj.host}/${shortCode}`;
    } catch {
      return url;
    }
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
          const displayUrl = getDisplayUrl(item.shortUrl);
          
          return (
            <Card key={item.id} className="p-4 hover-elevate transition-colors" data-testid={`card-url-${item.id}`}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <a 
                      href={item.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-mono font-medium text-primary hover:underline"
                      data-testid={`link-short-${item.id}`}
                    >
                      {displayUrl}
                    </a>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate" data-testid={`text-original-${item.id}`}>
                    {item.originalUrl}
                  </p>
                </div>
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
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
