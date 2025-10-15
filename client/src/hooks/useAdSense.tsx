import { useEffect } from 'react';

export function useAdSense() {
  useEffect(() => {
    const publisherId = import.meta.env.VITE_ADSENSE_PUBLISHER_ID;
    
    if (!publisherId) {
      console.warn('AdSense Publisher ID not found in environment variables');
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
      // Cleanup if needed
      const scriptToRemove = document.querySelector(`script[src*="adsbygoogle"]`);
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, []);
}
