import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

export default function AdSenseScript() {
  const { data: settings } = useQuery<{
    adsensePublisherId: string | null;
    adsenseEnabled: boolean;
  }>({
    queryKey: ["/api/settings/public"],
  });

  useEffect(() => {
    if (settings?.adsenseEnabled && settings?.adsensePublisherId) {
      const existingScript = document.querySelector(`script[src*="adsbygoogle.js"]`);
      
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${settings.adsensePublisherId}`;
        script.async = true;
        script.crossOrigin = "anonymous";
        document.head.appendChild(script);
      }
    }
  }, [settings]);

  return null;
}
