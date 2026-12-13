import Script from "next/script";
import { parseGa4Id } from "@/lib/ga4";

/**
 * Loads gtag.js for Google Analytics 4. The measurement ID comes from the
 * NEXT_PUBLIC_GA4_ID environment variable. When it is unset or is not a
 * valid `G-` ID, nothing is rendered.
 */
export function GoogleAnalytics() {
  const ga4Id = parseGa4Id(process.env.NEXT_PUBLIC_GA4_ID);
  if (!ga4Id) return null;

  return (
    <>
      <Script
        id="ga4-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
        strategy="afterInteractive"
      />
      <Script
        id="ga4-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(ga4Id)});`,
        }}
      />
    </>
  );
}
