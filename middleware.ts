import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

interface JWTPayload {
  sub: string;
  dni: string;
  role: 'ADMIN' | 'PATIENT' | 'DOCTOR';
  exp: number;
}

export function middleware(request: NextRequest) {
  console.log("🛡️ Middleware ejecutándose para:", request.url);

  const token = request.cookies.get('token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');
  
  const { pathname } = request.nextUrl;

  // Rutas públicas EXACTAS o que empiecen específicamente
  const isPublicPath = 
    pathname === '/' ||
    pathname.startsWith('/auth/login') ||
    pathname.startsWith('/auth/register') ||
    pathname.startsWith('/staff-medico') ||
    pathname.startsWith('/api/'); // Solo rutas de API
  
  // Si es una ruta pública
  if (isPublicPath) {
    console.log("🔓 Ruta pública:", pathname);
    
    // Si el usuario ya está autenticado, redirigir al dashboard correspondiente
    if (token && !pathname.startsWith('/api/')) {
      try {
        const decoded = jwtDecode<JWTPayload>(token);
        const isExpired = decoded.exp * 1000 < Date.now();
        
        if (!isExpired) {
          const redirectUrl = `/${decoded.role.toLowerCase()}/dashboard`;
          console.log("✅ Usuario autenticado, redirigiendo a:", redirectUrl);
          return NextResponse.redirect(new URL(redirectUrl, request.url));
        }
      } catch (error) {
        console.log("❌ Token inválido en ruta pública");
        // Token inválido, permitir acceso a ruta pública
      }
    }
    
    return NextResponse.next();
  }

  // Rutas protegidas
  console.log("🔒 Ruta protegida:", pathname);

  if (!token) {
    console.log("❌ No hay token, redirigiendo a login");
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  try {
    const decoded = jwtDecode<JWTPayload>(token);
    const isExpired = decoded.exp * 1000 < Date.now();

    if (isExpired) {
      console.log("❌ Token expirado");
      // Limpiar cookie expirada
      const response = NextResponse.redirect(new URL('/auth/login', request.url));
      response.cookies.delete('token');
      return response;
    }

    console.log("👤 Usuario autenticado:", decoded.role);

    // Verificar autorización por rol
    if (pathname.startsWith('/admin') && decoded.role !== 'ADMIN') {
      console.log("🚫 Acceso denegado a admin para rol:", decoded.role);
      return NextResponse.redirect(new URL(`/${decoded.role.toLowerCase()}/dashboard`, request.url));
    }

    if (pathname.startsWith('/patient') && decoded.role !== 'PATIENT') {
      console.log("🚫 Acceso denegado a patient para rol:", decoded.role);
      return NextResponse.redirect(new URL(`/${decoded.role.toLowerCase()}/dashboard`, request.url));
    }

    if (pathname.startsWith('/doctor') && decoded.role !== 'DOCTOR') {
      console.log("🚫 Acceso denegado a doctor para rol:", decoded.role);
      return NextResponse.redirect(new URL(`/${decoded.role.toLowerCase()}/dashboard`, request.url));
    }

    console.log("✅ Acceso permitido");
    return NextResponse.next();

  } catch (error) {
    console.log("❌ Error decodificando token:", error);
    const response = NextResponse.redirect(new URL('/auth/login', request.url));
    response.cookies.delete('token');
    return response;
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};