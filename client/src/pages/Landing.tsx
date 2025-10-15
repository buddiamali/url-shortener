import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import URLShortenerForm from "@/components/URLShortenerForm";
import ShortenedURLDisplay from "@/components/ShortenedURLDisplay";
import RecentURLsList, { type ShortenedURL } from "@/components/RecentURLsList";
import AdSenseBanner from "@/components/AdSenseBanner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { LogIn, Link2, Zap, Shield, BarChart3, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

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

  const features = [
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Shorten URLs instantly without any delay"
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Your links are safe and work forever"
    },
    {
      icon: BarChart3,
      title: "Track Clicks",
      description: "Sign in to monitor link performance"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <Header>
          <Link href="/login">
            <Button
              variant="outline"
              data-testid="button-login"
              className="gap-2"
            >
              <LogIn className="h-4 w-4" />
              Log In
            </Button>
          </Link>
        </Header>
        
        <main className="container mx-auto px-4 py-12 md:py-20 max-w-6xl">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-8 mb-16"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-2"
            >
              <Sparkles className="h-4 w-4" />
              Free URL Shortener
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight" data-testid="heading-main">
              <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/80 bg-clip-text text-transparent">
                Shorten Links,
              </span>
              <br />
              <span className="bg-gradient-to-r from-primary via-primary to-primary/70 bg-clip-text text-transparent">
                Share Anywhere
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-foreground/75 max-w-2xl mx-auto leading-relaxed">
              Transform long, unwieldy URLs into short, shareable links in seconds.
              <span className="block mt-2 font-medium text-foreground/90">No sign-up required to get started.</span>
            </p>
          </motion.div>

        {/* AdSense Banner - Top */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <AdSenseBanner 
            adSlot="1234567890"
            adFormat="horizontal"
            className="rounded-lg overflow-hidden border border-border/50 bg-muted/20 backdrop-blur-sm"
            style={{ minHeight: '90px' }}
          />
        </motion.div>

        {/* URL Shortener Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto mb-16"
        >
          <Card className="border-2 shadow-2xl bg-card/80 backdrop-blur-md border-primary/20">
            <CardContent className="p-6 md:p-10">
              <URLShortenerForm 
                onShorten={handleShorten} 
                isLoading={shortenMutation.isPending}
              />
              
              {currentShortened && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="mt-6"
                >
                  <ShortenedURLDisplay 
                    shortUrl={currentShortened.shortUrl}
                    originalUrl={currentShortened.originalUrl}
                    shortCode={currentShortened.shortCode}
                  />
                  
                  {/* AdSense Banner - After Result */}
                  <div className="mt-6">
                    <AdSenseBanner 
                      adSlot="9876543210"
                      adFormat="auto"
                      className="rounded-lg overflow-hidden border border-border/50 bg-muted/20 backdrop-blur-sm"
                      style={{ minHeight: '100px' }}
                    />
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid md:grid-cols-3 gap-6 mb-16"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
            >
              <Card className="hover-elevate h-full border-primary/20 bg-card/60 backdrop-blur-sm group">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="p-4 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl group-hover:from-primary/30 group-hover:to-primary/20 transition-colors">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="text-center relative overflow-hidden rounded-3xl p-12 mb-12"
        >
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 backdrop-blur-sm" />
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-primary/5 to-transparent" />
          
          <div className="relative z-10">
            <div className="inline-flex p-4 bg-primary/10 rounded-2xl mb-6">
              <Link2 className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Want more control?
            </h3>
            <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Sign up to manage all your links in one place, track clicks with detailed analytics, customize aliases, and unlock powerful features.
            </p>
            <Link href="/register">
              <Button
                size="lg"
                className="gap-2 text-base px-8 py-6 shadow-lg hover:shadow-xl transition-shadow"
                data-testid="link-signup"
              >
                <LogIn className="h-5 w-5" />
                Get Started for Free
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Recent URLs */}
        {recentUrls.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <RecentURLsList urls={recentUrls} />
          </motion.div>
        )}
        </main>
      </div>
    </div>
  );
}
