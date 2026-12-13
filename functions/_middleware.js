/**
 * Cloudflare Pages Middleware — Bloquea acceso público a archivos internos de repositorio.
 * Solo se invoca para las rutas internas declaradas en _routes.json (cero impacto en el sitio público).
 */
const PUBLIC_ALLOWLIST = new Set([
  '/',
  '/index.html',
  '/robots.txt',
  '/sitemap.xml'
]);

const PUBLIC_PREFIXES = ['/assets/', '/css/', '/js/'];

export async function onRequest(context) {
  const { pathname } = new URL(context.request.url);

  if (
    PUBLIC_ALLOWLIST.has(pathname) ||
    PUBLIC_PREFIXES.some(prefix => pathname.startsWith(prefix))
  ) {
    return context.next();
  }

  return new Response('Not Found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store'
    }
  });
}
