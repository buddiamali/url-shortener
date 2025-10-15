import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

interface PublicSettings {
  adsensePublisherId: string | null;
  adsenseEnabled: boolean;
  headerCode: string;
  footerCode: string;
  gtmCode: string;
  metaDescription: string;
  metaKeywords: string;
}

export default function CodeInjection() {
  const { data } = useQuery<PublicSettings>({
    queryKey: ["/api/settings/public"],
  });

  // Inject header code
  useEffect(() => {
    if (!data?.headerCode) return;

    const container = document.createElement("div");
    container.innerHTML = data.headerCode;
    
    // Move all elements to head
    const elements = Array.from(container.children);
    elements.forEach((element) => {
      document.head.appendChild(element);
    });

    // Cleanup function to remove injected elements
    return () => {
      elements.forEach((element) => {
        if (element.parentNode === document.head) {
          document.head.removeChild(element);
        }
      });
    };
  }, [data?.headerCode]);

  // Inject footer code
  useEffect(() => {
    if (!data?.footerCode) return;

    const container = document.createElement("div");
    container.innerHTML = data.footerCode;
    
    // Move all elements to end of body
    const elements = Array.from(container.children);
    elements.forEach((element) => {
      document.body.appendChild(element);
    });

    // Cleanup function to remove injected elements
    return () => {
      elements.forEach((element) => {
        if (element.parentNode === document.body) {
          document.body.removeChild(element);
        }
      });
    };
  }, [data?.footerCode]);

  // Inject Google Tag Manager
  useEffect(() => {
    if (!data?.gtmCode) return;

    // GTM Head Script
    const gtmHeadScript = document.createElement("script");
    gtmHeadScript.textContent = `
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','${data.gtmCode}');
    `;
    document.head.appendChild(gtmHeadScript);

    // GTM Body NoScript
    const gtmBodyNoScript = document.createElement("noscript");
    const gtmIframe = document.createElement("iframe");
    gtmIframe.src = `https://www.googletagmanager.com/ns.html?id=${data.gtmCode}`;
    gtmIframe.height = "0";
    gtmIframe.width = "0";
    gtmIframe.style.display = "none";
    gtmIframe.style.visibility = "hidden";
    gtmBodyNoScript.appendChild(gtmIframe);
    document.body.insertBefore(gtmBodyNoScript, document.body.firstChild);

    // Cleanup function
    return () => {
      if (gtmHeadScript.parentNode === document.head) {
        document.head.removeChild(gtmHeadScript);
      }
      if (gtmBodyNoScript.parentNode === document.body) {
        document.body.removeChild(gtmBodyNoScript);
      }
    };
  }, [data?.gtmCode]);

  // Inject SEO meta tags
  useEffect(() => {
    // Only run when data is loaded (not undefined)
    if (!data) return;

    // Update or create meta description only if admin has set a value
    if (data.metaDescription) {
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement("meta");
        metaDescription.setAttribute("name", "description");
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute("content", data.metaDescription);
    }

    // Update or create meta keywords only if admin has set a value
    if (data.metaKeywords) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement("meta");
        metaKeywords.setAttribute("name", "keywords");
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute("content", data.metaKeywords);
    }

    // Cleanup function (optional, since we're updating existing meta tags)
    return () => {
      // We intentionally don't remove meta tags on cleanup
      // as they should persist across component updates
    };
  }, [data?.metaDescription, data?.metaKeywords]);

  // This component doesn't render anything
  return null;
}
