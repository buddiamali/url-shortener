import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AdSenseContextType {
  publisherId: string | null;
  isLoading: boolean;
}

const AdSenseContext = createContext<AdSenseContextType>({
  publisherId: null,
  isLoading: true,
});

export function useAdSenseContext() {
  return useContext(AdSenseContext);
}

export function AdSenseProvider({ children }: { children: ReactNode }) {
  const [publisherId, setPublisherId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/settings/public')
      .then(res => res.json())
      .then(data => {
        if (data.adsenseEnabled && data.adsensePublisherId) {
          setPublisherId(data.adsensePublisherId);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch AdSense config:', err);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!publisherId) {
      return;
    }

    // Check if script already exists
    const existingScript = document.querySelector(`script[src*="adsbygoogle"]`);
    if (existingScript) {
      return;
    }

    // Create and append AdSense script
    const script = document.createElement('script');
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`;
    script.async = true;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.querySelector(`script[src*="adsbygoogle"]`);
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [publisherId]);

  return (
    <AdSenseContext.Provider value={{ publisherId, isLoading }}>
      {children}
    </AdSenseContext.Provider>
  );
}
