import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { LogIn, LogOut, ArrowLeft, Copy, Download, CheckCircle, XCircle, Layers, Sparkles } from "lucide-react";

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

  const urlCount = urlsText.split('\n').filter(url => url.trim().length > 0).length;
  const successCount = results.filter(r => !r.error).length;
  const errorCount = results.filter(r => r.error).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Header>
        {isAuthenticated ? (
          <Button
            onClick={() => window.location.href = '/api/logout'}
            variant="outline"
            data-testid="button-logout"
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </Button>
        ) : (
          <Button
            onClick={() => window.location.href = '/api/login'}
            variant="outline"
            data-testid="button-login"
            className="gap-2"
          >
            <LogIn className="h-4 w-4" />
            Log In
          </Button>
        )}
      </Header>

      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          {/* Header */}
          <div className="flex items-center gap-4">
            <Link href={isAuthenticated ? "/" : "/"}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Layers className="h-6 w-6 text-primary" />
                <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent" data-testid="heading-bulk">
                  Bulk URL Shortener
                </h2>
              </div>
              <p className="text-muted-foreground">
                Shorten up to 50 URLs at once. Enter one URL per line.
              </p>
            </div>
          </div>

          {/* Input Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="border-2 shadow-2xl bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      Enter URLs
                    </CardTitle>
                    <CardDescription>
                      Paste your URLs below, one per line
                    </CardDescription>
                  </div>
                  {urlCount > 0 && (
                    <div className="text-sm">
                      <span className={`font-semibold ${urlCount > 50 ? 'text-destructive' : 'text-primary'}`}>
                        {urlCount}
                      </span>
                      <span className="text-muted-foreground"> / 50 URLs</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="https://example.com/long-url-1&#10;https://example.com/long-url-2&#10;https://example.com/long-url-3"
                  value={urlsText}
                  onChange={(e) => setUrlsText(e.target.value)}
                  rows={10}
                  className="font-mono text-sm resize-none"
                  data-testid="textarea-urls"
                />
                <Button
                  onClick={handleBulkShorten}
                  disabled={bulkShortenMutation.isPending || urlCount === 0 || urlCount > 50}
                  className="w-full gap-2"
                  size="lg"
                  data-testid="button-shorten-all"
                >
                  {bulkShortenMutation.isPending ? (
                    <>
                      <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Shortening...
                    </>
                  ) : (
                    <>
                      <Layers className="h-5 w-5" />
                      Shorten All URLs
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Results */}
          {results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="border-2 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Results</CardTitle>
                      <CardDescription data-testid="text-success-count">
                        {successCount > 0 && `Successfully shortened ${successCount} ${successCount === 1 ? 'URL' : 'URLs'}`}
                        {errorCount > 0 && `, ${errorCount} failed`}
                      </CardDescription>
                    </div>
                    {successCount > 0 && (
                      <Button
                        variant="outline"
                        onClick={handleCopyAll}
                        className="gap-2"
                      >
                        <Copy className="h-4 w-4" />
                        Copy All
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {results.map((result, index) => (
                        <motion.div
                          key={`${result.originalUrl}-${index}`}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className={`p-4 rounded-lg border-2 ${
                            result.error 
                              ? 'bg-destructive/5 border-destructive/20' 
                              : 'bg-primary/5 border-primary/20 hover-elevate'
                          }`}
                          data-testid={`card-result-${index}`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex items-start gap-2">
                                {result.error ? (
                                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                                ) : (
                                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                )}
                                <div className="flex-1 min-w-0">
                                  {result.shortUrl ? (
                                    <p className="font-mono text-primary font-semibold break-all">
                                      short.link/{result.shortCode}
                                    </p>
                                  ) : (
                                    <p className="text-destructive font-medium">
                                      {result.error || 'Failed to shorten'}
                                    </p>
                                  )}
                                  <p className="text-sm text-muted-foreground truncate mt-1">
                                    {result.originalUrl}
                                  </p>
                                </div>
                              </div>
                            </div>
                            {result.shortUrl && (
                              <div className="flex gap-2 flex-shrink-0">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleCopy(result.shortUrl!)}
                                  className="gap-1"
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.location.href = `/api/qrcode/${result.shortCode}`}
                                  className="gap-1"
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
