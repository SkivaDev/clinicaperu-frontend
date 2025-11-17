import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware de Next.js para control de acceso básico
 * 
 * IMPORTANTE: En producción, las cookies HttpOnly de api.clinicaperu.org
 * NO son accesibles desde el edge runtime de app.clinicaperu.org.
 * Por lo tanto, este middleware solo define rutas públicas vs protegidas.
 * 
 * La validación de autenticación y roles se hace en:
 * 1. RoleGuard (client-side) - Verifica rol y redirige
 * 2. useAuth hook - Sincroniza estado con cookies
 * 3. Interceptor de axios - Maneja 401 y refresh token
 * 4. Backend - Validación final con decoradores @Roles()
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ============================================
  // RUTAS PÚBLICAS (acceso sin autenticación)
  // ============================================
  const publicPaths = [
    '/',                    // Landing page
    '/auth/login',          // Login
    '/auth/register',       // Registro
    '/staff-medico',        // Página pública de staff médico
  ];

  // Prefijos de rutas públicas
  const publicPrefixes = [
    '/api/',                // API routes de Next.js
    '/_next/',              // Assets de Next.js
    '/favicon',             // Favicon
  ];

  // Verificar si la ruta es pública
  const isPublicPath = 
    publicPaths.includes(pathname) ||
    publicPrefixes.some(prefix => pathname.startsWith(prefix));

  if (isPublicPath) {
    return NextResponse.next();
  }

  // ============================================
  // RUTAS PROTEGIDAS
  // ============================================
  // Las siguientes rutas requieren autenticación:
  // - /admin/*    -> Solo ADMIN (validado por RoleGuard)
  // - /doctor/*   -> Solo DOCTOR (validado por RoleGuard)
  // - /patient/*  -> Solo PATIENT (validado por RoleGuard)
  
  // Permitir acceso (RoleGuard se encarga de validar rol)
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};