import { useState } from "react";
import Header from "@/components/Header";
import URLShortenerForm from "@/components/URLShortenerForm";
import ShortenedURLDisplay from "@/components/ShortenedURLDisplay";
import RecentURLsList, { type ShortenedURL } from "@/components/RecentURLsList";

export default function Home() {
  const [currentShortened, setCurrentShortened] = useState<{ shortUrl: string; originalUrl: string } | null>(null);
  const [recentUrls, setRecentUrls] = useState<ShortenedURL[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleShorten = async (url: string) => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const shortCode = Math.random().toString(36).substring(2, 8);
      const shortUrl = `${window.location.origin}/${shortCode}`;
      
      const newUrl: ShortenedURL = {
        id: shortCode,
        shortUrl,
        originalUrl: url,
        createdAt: new Date(),
      };
      
      setCurrentShortened({ shortUrl, originalUrl: url });
      setRecentUrls(prev => [newUrl, ...prev].slice(0, 5));
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-semibold">Shorten Your Links Instantly</h2>
            <p className="text-muted-foreground">
              Paste your long URL and get a short link in seconds. No sign-up required.
            </p>
          </div>

          <URLShortenerForm onShorten={handleShorten} isLoading={isLoading} />

          {currentShortened && (
            <ShortenedURLDisplay 
              shortUrl={currentShortened.shortUrl}
              originalUrl={currentShortened.originalUrl}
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
