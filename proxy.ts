import { NextRequest, NextResponse } from 'next/server';

export function proxy(req: NextRequest) {
    const token = req.cookies.get('accessToken')?.value;
    const path = req.nextUrl.pathname;

        if ((path.startsWith('/dashboard') || path.startsWith('/invoice')) && !token) {
        const loginUrl = new URL('/login', req.url);
        loginUrl.searchParams.set('redirect', path);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
        matcher: ['/dashboard/:path*', '/invoice/:path*'],
};
