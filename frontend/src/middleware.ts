import { NextResponse, type NextRequest } from 'next/server';

/**
 * First line of defence: no session cookie, no admin page. The cookie is only checked for
 * presence here; the protected layout verifies it with the API on every request, and every
 * admin API route re-verifies the signed token independently.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();
  if (!req.cookies.has('admin_token')) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
