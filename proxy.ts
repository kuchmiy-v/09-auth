import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function appendSetCookies(
  target: NextResponse,
  setCookie: string | string[] | undefined
) {
  if (!setCookie) return;
  const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
  cookieArray.forEach((cookie) => {
    target.headers.append('set-cookie', cookie);
  });
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  const isPrivate = privateRoutes.some((route) => pathname.startsWith(route));
  const isPublic = publicRoutes.some((route) => pathname.startsWith(route));

  if (isPrivate) {
    if (!accessToken) {
      if (refreshToken) {
        try {
          const response = await checkSession();
          const setCookie = response.headers['set-cookie'];

          if (response.status === 200 && response.data) {
            const redirectRes = NextResponse.redirect(req.url);
            appendSetCookies(redirectRes, setCookie);
            return redirectRes;
          }
        } catch {
          return NextResponse.redirect(new URL('/sign-in', req.url));
        }
      }

      return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    return NextResponse.next();
  }

  if (isPublic) {
    if (accessToken) {
      return NextResponse.redirect(new URL('/', req.url));
    }

    if (refreshToken) {
      try {
        const response = await checkSession();
        const setCookie = response.headers['set-cookie'];

        if (response.status === 200 && response.data) {
          const redirectRes = NextResponse.redirect(new URL('/', req.url));
          appendSetCookies(redirectRes, setCookie);
          return redirectRes;
        }
      } catch {
        return NextResponse.next();
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};