import Script from "next/script";
import { GA_ID } from "@/lib/analytics";

/**
 * Google Analytics 4 for the shop pages (the admin panel isn't tracked). Page changes inside the site
 * are counted by GA4's enhanced measurement ("page changes based on browser history events"), which is
 * on by default for web streams.
 */
export default function Analytics() {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
