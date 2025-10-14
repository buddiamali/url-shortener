import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Link2, Loader2, Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";

interface URLShortenerFormProps {
  onShorten: (url: string, customSlug?: string) => void;
  isLoading?: boolean;
}

export default function URLShortenerForm({ onShorten, isLoading = false }: URLShortenerFormProps) {
  const [url, setUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [urlError, setUrlError] = useState("");
  const [slugError, setSlugError] = useState("");

  const validateURL = (value: string) => {
    if (!value.trim()) {
      setUrlError("Please enter a URL");
      return false;
    }

    try {
      let urlToValidate = value.trim();
      
      if (!urlToValidate.match(/^https?:\/\//i)) {
        urlToValidate = `https://${urlToValidate}`;
      }

      new URL(urlToValidate);
      setUrlError("");
      return urlToValidate;
    } catch {
      setUrlError("Please enter a valid URL");
      return false;
    }
  };

  const validateSlug = (value: string) => {
    if (!value) {
      setSlugError("");
      return true;
    }

    // Check format
    const slugRegex = /^[a-zA-Z0-9_-]+$/;
    if (!slugRegex.test(value)) {
      setSlugError("Only letters, numbers, hyphens, and underscores allowed");
      return false;
    }

    // Check length
    if (value.length < 3 || value.length > 20) {
      setSlugError("Must be between 3 and 20 characters");
      return false;
    }

    setSlugError("");
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validatedURL = validateURL(url);
    const isSlugValid = validateSlug(customSlug);
    
    if (validatedURL && isSlugValid) {
      onShorten(validatedURL, customSlug.trim() || undefined);
    }
  };

  const handleUrlBlur = () => {
    if (url.trim()) {
      validateURL(url);
    }
  };

  const handleSlugBlur = () => {
    if (customSlug.trim()) {
      validateSlug(customSlug.trim());
    }
  };

  return (
    <Card className="p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-4">
            <Link2 className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-medium">Shorten your link</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <Input
                type="text"
                placeholder="Paste your long URL here..."
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (urlError) setUrlError("");
                }}
                onBlur={handleUrlBlur}
                className={`font-mono ${urlError ? "border-destructive" : ""}`}
                disabled={isLoading}
                data-testid="input-url"
              />
              {urlError && (
                <p className="text-sm text-destructive mt-2" data-testid="text-url-error">
                  {urlError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="custom-slug" className="text-sm flex items-center gap-2 text-muted-foreground">
                <Sparkles className="w-4 h-4" />
                Custom slug (optional)
              </Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">short.link/</span>
                <Input
                  id="custom-slug"
                  type="text"
                  placeholder="my-custom-link"
                  value={customSlug}
                  onChange={(e) => {
                    setCustomSlug(e.target.value);
                    if (slugError) setSlugError("");
                  }}
                  onBlur={handleSlugBlur}
                  className={`font-mono ${slugError ? "border-destructive" : ""}`}
                  disabled={isLoading}
                  data-testid="input-custom-slug"
                />
              </div>
              {slugError && (
                <p className="text-sm text-destructive" data-testid="text-slug-error">
                  {slugError}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Leave empty for a random short code
              </p>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading || !url.trim()}
              className="w-full"
              data-testid="button-shorten"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Shortening...
                </>
              ) : (
                "Shorten URL"
              )}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
