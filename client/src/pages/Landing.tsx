import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import Header from "@/components/Header";
import URLShortenerForm from "@/components/URLShortenerForm";
import ShortenedURLDisplay from "@/components/ShortenedURLDisplay";
import RecentURLsList, { type ShortenedURL } from "@/components/RecentURLsList";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";

interface ShortenResponse {
  shortCode: string;
  shortUrl: string;
  originalUrl: string;
}

export default function Landing() {
  const [currentShortened, setCurrentShortened] = useState<{ shortUrl: string; originalUrl: string; shortCode: string } | null>(null);
  const [recentUrls, setRecentUrls] = useState<ShortenedURL[]>([]);
  const { toast } = useToast();

  const shortenMutation = useMutation({
    mutationFn: async ({ originalUrl, customSlug }: { originalUrl: string; customSlug?: string }) => {
      const response = await apiRequest("POST", "/api/shorten", { originalUrl, customSlug });
      const data: ShortenResponse = await response.json();
      return data;
    },
    onSuccess: (data) => {
      setCurrentShortened({
        shortUrl: data.shortUrl,
        originalUrl: data.originalUrl,
        shortCode: data.shortCode,
      });

      const newUrl: ShortenedURL = {
        id: data.shortCode,
        shortUrl: data.shortUrl,
        originalUrl: data.originalUrl,
        createdAt: new Date(),
      };

      setRecentUrls(prev => [newUrl, ...prev.filter(u => u.id !== data.shortCode)].slice(0, 5));
      
      toast({
        title: "Success!",
        description: "Your URL has been shortened",
      });
    },
    onError: (error: any) => {
      console.error('Shorten URL error:', error);
      
      let errorMessage = "Failed to shorten URL";
      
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

  const handleShorten = (url: string, customSlug?: string) => {
    shortenMutation.mutate({ originalUrl: url, customSlug });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header>
        <Button
          onClick={() => window.location.href = '/api/login'}
          variant="outline"
          data-testid="button-login"
        >
          <LogIn className="h-4 w-4 mr-2" />
          Log In
        </Button>
      </Header>
      
      <main className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-semibold" data-testid="heading-main">Shorten Your Links Instantly</h2>
            <p className="text-muted-foreground">
              Paste your long URL and get a short link in seconds. No sign-up required.
            </p>
            <p className="text-sm text-muted-foreground">
              Want to manage your links?{" "}
              <button
                onClick={() => window.location.href = '/api/login'}
                className="text-primary hover:underline"
                data-testid="link-signup"
              >
                Sign up or log in
              </button>
            </p>
          </div>

          <URLShortenerForm 
            onShorten={handleShorten} 
            isLoading={shortenMutation.isPending} 
          />

          {currentShortened && (
            <ShortenedURLDisplay 
              shortUrl={currentShortened.shortUrl}
              originalUrl={currentShortened.originalUrl}
              shortCode={currentShortened.shortCode}
            />
          )}

          {recentUrls.length > 0 && (
            <RecentURLsList urls={recentUrls} />
          )}
        </div>
      </main>

      <footer className="border-t border-border mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Free URL shortener • No expiration • Instant links</p>
        </div>
      </footer>
    </div>
  );
}
