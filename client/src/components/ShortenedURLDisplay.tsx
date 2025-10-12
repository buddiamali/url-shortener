import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Copy, ExternalLink } from "lucide-react";

interface ShortenedURLDisplayProps {
  shortUrl: string;
  originalUrl: string;
}

export default function ShortenedURLDisplay({ shortUrl, originalUrl }: ShortenedURLDisplayProps) {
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

  // Extract host and short code from the URL
  const getDisplayUrl = (url: string) => {
    try {
      const urlObj = new URL(url);
      const shortCode = urlObj.pathname.substring(1); // Remove leading slash
      return `${urlObj.host}/${shortCode}`;
    } catch {
      return url; // Fallback to full URL if parsing fails
    }
  };

  const displayUrl = getDisplayUrl(shortUrl);

  return (
    <Card className="p-6 bg-primary/5 border-primary/20">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground mb-2">Your shortened URL</p>
            <a 
              href={shortUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-lg font-mono font-medium text-primary hover:underline break-all flex items-center gap-2 group"
              data-testid="link-shortened"
            >
              {displayUrl}
              <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </a>
          </div>
          <Button
            variant="default"
            size="default"
            onClick={handleCopy}
            className="flex-shrink-0"
            data-testid="button-copy"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </>
            )}
          </Button>
        </div>
        
        <div className="pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground mb-1">Original URL</p>
          <p className="text-sm font-mono text-foreground/70 break-all" data-testid="text-original-url">
            {originalUrl}
          </p>
        </div>
      </div>
    </Card>
  );
}
