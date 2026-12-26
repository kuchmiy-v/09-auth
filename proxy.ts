import { NextResponse, type NextRequest } from 'next/server';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function hasAuthCookie(req: NextRequest): boolean {
  const allCookies = req.cookies.getAll();
  return allCookies.some(
    (c) =>
      c.name.toLowerCase().includes('token') ||
      c.name.toLowerCase().includes('session') ||
      c.name.toLowerCase().includes('auth')
  );
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAuth = hasAuthCookie(req);

  const isPrivate = privateRoutes.some((route) => pathname.startsWith(route));
  const isPublic = publicRoutes.some((route) => pathname.startsWith(route));

  if (isPrivate && !isAuth) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  if (isPublic && isAuth) {
    return NextResponse.redirect(new URL('/profile', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};

// Якщо бекенд виставляє cookie з іншою назвою — перевірити їх у DevTools -> Application -> Cookies після логіну.