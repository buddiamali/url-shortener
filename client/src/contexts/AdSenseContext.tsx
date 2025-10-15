import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';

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
  const { data: settings, isLoading } = useQuery<{
    adsenseEnabled: boolean;
    adsensePublisherId: string | null;
  }>({
    queryKey: ['/api/settings/public'],
    refetchInterval: 30000, // Refetch every 30 seconds for updates
  });

  const publisherId = settings?.adsenseEnabled && settings?.adsensePublisherId 
    ? settings.adsensePublisherId 
    : null;

  useEffect(() => {
    const existingScript = document.querySelector(`script[src*="adsbygoogle"]`);
    
    if (publisherId && !existingScript) {
      // Add AdSense script when enabled
      const script = document.createElement('script');
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    } else if (!publisherId && existingScript) {
      // Remove AdSense script when disabled
      existingScript.remove();
      // Clear adsbygoogle array
      if (window.adsbygoogle) {
        window.adsbygoogle.length = 0;
      }
    }
  }, [publisherId]);

  return (
    <AdSenseContext.Provider value={{ publisherId, isLoading }}>
      {children}
    </AdSenseContext.Provider>
  );
}
