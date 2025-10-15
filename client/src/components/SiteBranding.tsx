import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

interface PublicSettings {
  adsensePublisherId: string | null;
  adsenseEnabled: boolean;
  headerCode: string;
  footerCode: string;
  gtmCode: string;
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
}

export default function SiteBranding() {
  const { data } = useQuery<PublicSettings>({
    queryKey: ["/api/settings/public"],
  });

  // Update favicon
  useEffect(() => {
    if (!data?.faviconUrl) return;

    // Remove existing favicon links
    const existingFavicons = document.querySelectorAll("link[rel*='icon']");
    existingFavicons.forEach((link) => link.remove());

    // Add new favicon
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = data.faviconUrl;
    document.head.appendChild(link);

    // Cleanup function
    return () => {
      if (link.parentNode === document.head) {
        document.head.removeChild(link);
      }
    };
  }, [data?.faviconUrl]);

  // Update page title with site name
  useEffect(() => {
    if (!data?.siteName) {
      document.title = "ShortLink - URL Shortener";
      return;
    }

    document.title = `${data.siteName} - URL Shortener`;
  }, [data?.siteName]);

  // This component doesn't render anything
  return null;
}
