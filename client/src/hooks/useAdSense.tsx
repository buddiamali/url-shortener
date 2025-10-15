import { useEffect, useState } from 'react';

export function useAdSense() {
  const [publisherId, setPublisherId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch publisher ID from config API
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.adsensePublisherId) {
          setPublisherId(data.adsensePublisherId);
        } else {
          console.warn('AdSense Publisher ID not configured');
        }
      })
      .catch(err => {
        console.error('Failed to fetch AdSense config:', err);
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
      // Cleanup if needed
      const scriptToRemove = document.querySelector(`script[src*="adsbygoogle"]`);
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [publisherId]);

  return publisherId;
}
