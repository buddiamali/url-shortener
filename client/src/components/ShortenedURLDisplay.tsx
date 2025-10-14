import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, Copy } from "lucide-react";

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

  // Extract just the short code
  const shortCode = shortUrl.split('/').pop() || '';

  return (
    <Card className="p-6 bg-primary/5 border-primary/20">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground mb-2">Your short code</p>
            <div className="space-y-2">
              <p className="text-3xl font-mono font-semibold text-primary break-all" data-testid="text-short-code">
                {shortCode}
              </p>
              <a 
                href={shortUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs font-mono text-muted-foreground hover:text-foreground hover:underline break-all block"
                data-testid="link-shortened"
              >
                Full link: {shortUrl}
              </a>
            </div>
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
                Copy Link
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
