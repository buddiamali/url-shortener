import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

interface AdSenseAdProps {
  slot?: string;
  format?: "auto" | "horizontal" | "vertical" | "rectangle";
  style?: React.CSSProperties;
  className?: string;
}

export default function AdSenseAd({ 
  slot = "1234567890", 
  format = "auto",
  style,
  className 
}: AdSenseAdProps) {
  const { data: settings } = useQuery<{
    adsensePublisherId: string | null;
    adsenseEnabled: boolean;
  }>({
    queryKey: ["/api/settings/public"],
  });

  useEffect(() => {
    if (settings?.adsenseEnabled && settings?.adsensePublisherId) {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (e) {
        console.error("AdSense error:", e);
      }
    }
  }, [settings]);

  if (!settings?.adsenseEnabled || !settings?.adsensePublisherId) {
    return null;
  }

  return (
    <ins
      className={`adsbygoogle ${className || ""}`}
      style={style || { display: "block", textAlign: "center" }}
      data-ad-client={settings.adsensePublisherId}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive="true"
    />
  );
}
