import { NextResponse, type NextRequest } from 'next/server'

import { DEFAULT_LOCALE, internalPath, isLocale, resolvePath } from '@/i18n/config'

export function proxy(request: NextRequest) {
  const result = resolvePath(request.nextUrl.pathname)
  const url = request.nextUrl.clone()

  // Bilinmeyen yol: dil önekine göre yerelleştirilmiş 404 yakalayıcısına yönlendir.
  if (!result) {
    const first = request.nextUrl.pathname.split('/').filter(Boolean)[0]
    const locale = first && isLocale(first) ? first : DEFAULT_LOCALE
    url.pathname = `/${locale}/_yok`
    return NextResponse.rewrite(url)
  }

  if ('redirect' in result) {
    url.pathname = result.redirect
    return NextResponse.redirect(url, 308)
  }

  url.pathname = internalPath(result)
  return NextResponse.rewrite(url)
}

export const config = {
  // admin, api, _next, _vercel, media ve dosya uzantılı istekler proxy'den geçmez.
  matcher: ['/((?!(?:admin|api|_next|_vercel|media)(?:/|$)|.*\\..*).*)'],
}
