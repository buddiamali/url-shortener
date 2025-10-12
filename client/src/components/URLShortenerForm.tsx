import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Link2, Loader2 } from "lucide-react";

interface URLShortenerFormProps {
  onShorten: (url: string) => void;
  isLoading?: boolean;
}

export default function URLShortenerForm({ onShorten, isLoading = false }: URLShortenerFormProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const validateURL = (value: string) => {
    if (!value.trim()) {
      setError("Please enter a URL");
      return false;
    }

    try {
      let urlToValidate = value.trim();
      
      if (!urlToValidate.match(/^https?:\/\//i)) {
        urlToValidate = `https://${urlToValidate}`;
      }

      new URL(urlToValidate);
      setError("");
      return urlToValidate;
    } catch {
      setError("Please enter a valid URL");
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validatedURL = validateURL(url);
    if (validatedURL) {
      onShorten(validatedURL);
    }
  };

  const handleBlur = () => {
    if (url.trim()) {
      validateURL(url);
    }
  };

  return (
    <Card className="p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-4">
            <Link2 className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-medium">Shorten your link</h2>
          </div>
          
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Paste your long URL here..."
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError("");
                }}
                onBlur={handleBlur}
                className={`font-mono ${error ? "border-destructive" : ""}`}
                disabled={isLoading}
                data-testid="input-url"
              />
              {error && (
                <p className="text-sm text-destructive mt-2" data-testid="text-error">
                  {error}
                </p>
              )}
            </div>
            <Button 
              type="submit" 
              disabled={isLoading || !url.trim()}
              data-testid="button-shorten"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Shortening...
                </>
              ) : (
                "Shorten"
              )}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
