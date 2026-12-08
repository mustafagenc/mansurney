import Script from 'next/script'

export function GoogleAnalytics({ id: propId }: { id?: string | null }) {
  const id = propId?.trim() || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  if (!id || process.env.VERCEL_ENV !== 'production') return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(id)});
        `}
      </Script>
    </>
  )
}
