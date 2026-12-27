import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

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

          if (setCookie) {
            const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
            const nextResponse = NextResponse.next();

            cookieArray.forEach((c) => {
              nextResponse.headers.append('set-cookie', c);
            });

            return nextResponse;
          }

          if (response.status === 200 && response.data) {
            return NextResponse.next();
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
      return NextResponse.redirect(new URL('/profile', req.url));
    }

    if (refreshToken) {
      try {
        const response = await checkSession();
        const setCookie = response.headers['set-cookie'];

        if (response.status === 200 && response.data) {
          const redirectRes = NextResponse.redirect(new URL('/profile', req.url));
          if (setCookie) {
            const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
            cookieArray.forEach((c) => redirectRes.headers.append('set-cookie', c));
          }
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