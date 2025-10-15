import { useEffect, useRef, useState } from "react";

interface AdSenseBannerProps {
  adSlot: string;
  adFormat?: "auto" | "fluid" | "rectangle" | "vertical" | "horizontal";
  className?: string;
  style?: React.CSSProperties;
}

export default function AdSenseBanner({ 
  adSlot, 
  adFormat = "auto",
  className = "",
  style = {}
}: AdSenseBannerProps) {
  const adRef = useRef<HTMLDivElement>(null);
  const [publisherId, setPublisherId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch publisher ID from config API
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.adsensePublisherId) {
          setPublisherId(data.adsensePublisherId);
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

    try {
      if (window.adsbygoogle && adRef.current) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (error) {
      console.error('AdSense error:', error);
    }
  }, [publisherId]);

  if (!publisherId) {
    return null;
  }

  return (
    <div 
      ref={adRef}
      className={`adsense-container ${className}`}
      style={style}
    >
      <ins
        className="adsbygoogle"
        style={{ display: 'block', ...style }}
        data-ad-client={publisherId}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive="true"
      />
    </div>
  );
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}
