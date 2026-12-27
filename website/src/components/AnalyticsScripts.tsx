"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { site } from "@/config/site";

const KEY = "it-consent";
const EVENT = "it-consent-change";

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
/** "yes" | "no" | "ask" (no answer yet) | "off" (server render) */
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "ask";
  } catch {
    return "no";
  }
};

type Labels = { text: string; accept: string; decline: string; more: string };

/** Asks once, then loads GA4 / Yandex Metrica / GTM / Meta Pixel only after a "yes". */
export default function AnalyticsScripts({ labels, privacyHref }: { labels: Labels; privacyHref: string }) {
  const { ga4, gtm, metaPixel, metrica } = site.analytics;
  const stored = useSyncExternalStore(subscribe, read, () => "off");
  const [answer, setAnswer] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Let the first screen show before asking.
    const id = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(id);
  }, []);

  if (!ga4 && !gtm && !metaPixel && !metrica) return null;
  const state = answer ?? stored;
  const decide = (v: "yes" | "no") => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      // Private mode: the answer lasts for this page only.
    }
    setAnswer(v);
    window.dispatchEvent(new Event(EVENT));
  };
  const safe = (id: string) => id.replace(/[^A-Za-z0-9_-]/g, "");

  if (state === "ask")
    return ready ? (
      <section
        aria-label={labels.more}
        className="fixed bottom-5 left-4 right-24 z-40 rounded-[var(--radius)] border border-line bg-white p-4 text-sm text-ink shadow-[0_12px_40px_-12px_rgb(0_0_0/0.4)] sm:right-auto sm:max-w-sm"
      >
        <p>
          {labels.text}{" "}
          <a href={privacyHref} className="underline underline-offset-2 hover:text-red">{labels.more}</a>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => decide("yes")} className="min-h-11 rounded-full border border-ink bg-ink px-5 font-semibold text-white">{labels.accept}</button>
          <button type="button" onClick={() => decide("no")} className="min-h-11 rounded-full border border-ink px-5 font-semibold">{labels.decline}</button>
        </div>
      </section>
    ) : null;
  if (state !== "yes") return null;

  return (
    <>
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${safe(gtm)}');`}
        </Script>
      )}
      {ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${safe(ga4)}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${safe(ga4)}');`}
          </Script>
        </>
      )}
      {metrica && (
        <Script id="metrica" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${Number(metrica) || 0},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true});`}
        </Script>
      )}
      {metaPixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${safe(metaPixel)}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
