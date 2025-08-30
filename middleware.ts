import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

interface JWTPayload {
  sub: string;
  dni: string;
  role: 'ADMIN' | 'PATIENT';
  exp: number;
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');
  
  const { pathname } = request.nextUrl;

  // Rutas públicas
  if (pathname.startsWith('/login') || pathname.startsWith('/register')) {
    if (token) {
      try {
        const decoded = jwtDecode<JWTPayload>(token);
        const isExpired = decoded.exp * 1000 < Date.now();
        
        if (!isExpired) {
          // Usuario ya autenticado, redirigir a dashboard
          const redirectUrl = decoded.role === 'ADMIN' 
            ? '/admin/dashboard' 
            : '/patient/dashboard';
          return NextResponse.redirect(new URL(redirectUrl, request.url));
        }
      } catch (error) {
        // Token inválido, continuar a auth
      }
    }
    return NextResponse.next();
  }

  // Rutas protegidas
  if (pathname.startsWith('/admin') || pathname.startsWith('/patient')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const decoded = jwtDecode<JWTPayload>(token);
      const isExpired = decoded.exp * 1000 < Date.now();

      if (isExpired) {
        return NextResponse.redirect(new URL('/login', request.url));
      }

      // Verificar autorización por rol
      if (pathname.startsWith('/admin') && decoded.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/patient/dashboard', request.url));
      }
      
      if (pathname.startsWith('/patient') && decoded.role !== 'PATIENT') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }

    } catch (error) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/patient/:path*',
    '/login',
    '/register'
  ]
};