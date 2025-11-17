import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rutas públicas que NO requieren autenticación
  const isPublicPath = 
    pathname === '/' ||
    pathname.startsWith('/auth/') ||
    pathname.startsWith('/staff-medico') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon');
  
  // Permitir acceso a rutas públicas sin validación
  if (isPublicPath) {
    return NextResponse.next();
  }

  // Para rutas protegidas, simplemente permitir el acceso
  // La validación real se hace en el cliente mediante:
  // 1. El store de Zustand (auth-storage)
  // 2. Los componentes que llaman a /users/profile
  // 3. El interceptor de axios que maneja 401
  
  // El middleware ya no valida tokens porque en producción
  // las cookies HttpOnly de api.clinicaperu.org no son accesibles
  // desde el edge runtime de app.clinicaperu.org
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};