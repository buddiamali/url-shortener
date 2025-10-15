import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { LogIn, LogOut, ArrowLeft, Copy, Download, CheckCircle, XCircle } from "lucide-react";

interface BulkResult {
  shortCode?: string;
  shortUrl?: string;
  originalUrl: string;
  error?: string;
}

export default function Bulk() {
  const { user, isAuthenticated } = useAuth();
  const [urlsText, setUrlsText] = useState("");
  const [results, setResults] = useState<BulkResult[]>([]);
  const { toast } = useToast();

  const bulkShortenMutation = useMutation({
    mutationFn: async (urls: string[]) => {
      const response = await apiRequest("POST", "/api/bulk-shorten", { urls });
      const data = await response.json();
      return data.results as BulkResult[];
    },
    onSuccess: (data) => {
      setResults(data);
      const successCount = data.filter(r => !r.error).length;
      const errorCount = data.filter(r => r.error).length;
      
      toast({
        title: "Bulk shortening complete",
        description: `${successCount} links created${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
      });
    },
    onError: (error: any) => {
      console.error('Bulk shorten error:', error);
      
      let errorMessage = "Failed to shorten URLs";
      if (error?.message) {
        const msg = error.message;
        try {
          const statusCodeMatch = msg.match(/^(\d+):\s*/);
          if (statusCodeMatch) {
            const remainingMsg = msg.replace(statusCodeMatch[0], '');
            try {
              const parsed = JSON.parse(remainingMsg);
              if (parsed.error) {
                errorMessage = parsed.error;
              }
            } catch {
              errorMessage = remainingMsg || errorMessage;
            }
          } else {
            errorMessage = msg;
          }
        } catch {
          errorMessage = msg;
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleBulkShorten = () => {
    const urls = urlsText
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.length > 0);

    if (urls.length === 0) {
      toast({
        title: "Error",
        description: "Please enter at least one URL",
        variant: "destructive",
      });
      return;
    }

    if (urls.length > 50) {
      toast({
        title: "Error",
        description: "Maximum 50 URLs allowed at once",
        variant: "destructive",
      });
      return;
    }

    setResults([]);
    bulkShortenMutation.mutate(urls);
  };

  const handleCopy = async (shortUrl: string) => {
    await navigator.clipboard.writeText(shortUrl);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard",
    });
  };

  const handleCopyAll = async () => {
    const successUrls = results
      .filter(r => r.shortUrl)
      .map(r => r.shortUrl)
      .join('\n');
    
    await navigator.clipboard.writeText(successUrls);
    toast({
      title: "Copied!",
      description: `${results.filter(r => r.shortUrl).length} links copied to clipboard`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header>
        {isAuthenticated ? (
          <Button
            onClick={() => window.location.href = '/api/logout'}
            variant="outline"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Log Out
          </Button>
        ) : (
          <Button
            onClick={() => window.location.href = '/api/login'}
            variant="outline"
            data-testid="button-login"
          >
            <LogIn className="h-4 w-4 mr-2" />
            Log In
          </Button>
        )}
      </Header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <Link href={isAuthenticated ? "/" : "/"}>
              <Button variant="outline" data-testid="button-back">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h2 className="text-3xl font-semibold" data-testid="heading-bulk">Bulk URL Shortener</h2>
              <p className="text-muted-foreground mt-1">
                Shorten multiple URLs at once. Enter one URL per line (max 50).
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Enter URLs</CardTitle>
              <CardDescription>
                Paste your URLs below, one per line
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={urlsText}
                onChange={(e) => setUrlsText(e.target.value)}
                placeholder="https://example.com/very-long-url-1&#10;https://example.com/very-long-url-2&#10;https://example.com/very-long-url-3"
                className="min-h-[200px] font-mono"
                data-testid="textarea-urls"
              />
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground" data-testid="text-url-count">
                  {urlsText.split('\n').filter(url => url.trim().length > 0).length} URLs
                </p>
                <Button
                  onClick={handleBulkShorten}
                  disabled={bulkShortenMutation.isPending}
                  data-testid="button-shorten-all"
                >
                  {bulkShortenMutation.isPending ? "Shortening..." : "Shorten All"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {results.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Results</CardTitle>
                  {results.filter(r => r.shortUrl).length > 0 && (
                    <Button
                      variant="outline"
                      onClick={handleCopyAll}
                      data-testid="button-copy-all"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy All Links
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        result.error ? 'border-destructive/50 bg-destructive/5' : 'border-border'
                      }`}
                      data-testid={`result-${index}`}
                    >
                      {result.error ? (
                        <div className="flex items-start gap-3">
                          <XCircle className="h-5 w-5 text-destructive mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-mono truncate text-muted-foreground">
                              {result.originalUrl}
                            </p>
                            <p className="text-sm text-destructive mt-1" data-testid={`error-${index}`}>
                              {result.error}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-primary font-medium" data-testid={`short-url-${index}`}>
                              short.link/{result.shortCode}
                            </p>
                            <p className="text-sm text-muted-foreground truncate mt-1">
                              {result.originalUrl}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCopy(result.shortUrl!)}
                              data-testid={`button-copy-${index}`}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.location.href = `/api/qrcode/${result.shortCode}`}
                              data-testid={`button-qr-${index}`}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
