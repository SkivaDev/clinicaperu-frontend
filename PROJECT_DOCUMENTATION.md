# ClinicaPeru Frontend - Documentación Completa del Proyecto

## 📋 Información General

**Nombre del Proyecto:** ClinicaPeru Frontend  
**Versión:** 0.1.0  
**Tecnología Principal:** Next.js 15.5.2 con React 19.1.0  
**Tipo de Aplicación:** Sistema de Gestión Médica - Frontend  
**Puerto de Desarrollo:** 4321  
**Estado:** En desarrollo activo  

## 🏗️ Arquitectura del Proyecto

### Stack Tecnológico Principal
- **Framework:** Next.js 15.5.2 (App Router)
- **React:** 19.1.0
- **TypeScript:** 5.x
- **Styling:** Tailwind CSS 4.x
- **UI Components:** Radix UI + shadcn/ui
- **State Management:** Zustand 5.0.8
- **Data Fetching:** TanStack Query 5.85.5
- **HTTP Client:** Axios 1.11.0
- **Form Handling:** React Hook Form + Zod
- **Authentication:** JWT con cookies
- **Icons:** Lucide React
- **Calendar:** React Big Calendar
- **Notifications:** Sonner

### Estructura de Directorios

```
clinicaperu-frontend/
├── app/                          # App Router de Next.js
│   ├── admin/                    # Rutas administrativas
│   │   ├── clinics/             # Gestión de clínicas
│   │   ├── doctors/             # Gestión de doctores
│   │   ├── specialties/         # Gestión de especialidades
│   │   └── dashboard/           # Dashboard administrativo
│   ├── auth/                     # Autenticación
│   │   ├── login/               # Página de login
│   │   └── register/            # Página de registro
│   ├── doctor/                  # Rutas del doctor
│   │   ├── appointments/        # Citas del doctor
│   │   └── dashboard/          # Dashboard del doctor
│   ├── patient/                 # Rutas del paciente
│   │   └── dashboard/          # Dashboard del paciente
│   ├── staff-medico/            # Página de staff médico
│   ├── layout.tsx               # Layout principal
│   ├── page.tsx                 # Página de inicio
│   └── globals.css              # Estilos globales
├── components/                   # Componentes reutilizables
│   ├── admin/                   # Componentes administrativos
│   ├── auth/                    # Componentes de autenticación
│   ├── calendar/                # Componentes de calendario
│   ├── layout/                  # Componentes de layout
│   ├── providers/               # Providers de contexto
│   └── ui/                      # Componentes UI base
├── hooks/                        # Custom hooks
├── lib/                         # Utilidades y configuración
│   ├── validations/             # Esquemas de validación
│   ├── api.ts                   # Cliente API
│   └── utils.ts                 # Utilidades generales
├── store/                       # Estado global (Zustand)
├── types/                       # Definiciones de TypeScript
├── middleware.ts                # Middleware de Next.js
├── next.config.ts               # Configuración de Next.js
├── package.json                 # Dependencias del proyecto
└── tsconfig.json                # Configuración de TypeScript
```

## 🔐 Sistema de Autenticación

### Características de Seguridad
- **Autenticación JWT:** Tokens seguros con expiración
- **Middleware de Protección:** Rutas protegidas por rol
- **Cookies Seguras:** Configuración con SameSite=Strict
- **Sincronización de Estado:** Entre Zustand y cookies
- **Redirección Automática:** Según rol del usuario

### Roles de Usuario
1. **ADMIN:** Acceso completo al sistema administrativo
2. **DOCTOR:** Acceso a citas y pacientes
3. **PATIENT:** Acceso a citas propias y perfil

### Flujo de Autenticación
```typescript
// Middleware verifica token en cada request
// Redirección automática según rol:
// ADMIN → /admin/dashboard
// DOCTOR → /doctor/dashboard  
// PATIENT → /patient/dashboard
```

## 🎨 Sistema de Diseño

### Tema y Colores
- **Framework CSS:** Tailwind CSS 4.x
- **Componentes:** shadcn/ui con estilo "new-york"
- **Tema:** Soporte para modo claro/oscuro
- **Colores Base:** Neutral con variables CSS personalizadas
- **Iconos:** Lucide React (542 iconos disponibles)

### Componentes UI Principales
- **Button:** Botones con variantes y tamaños
- **Card:** Tarjetas para contenido
- **Form:** Formularios con validación
- **Input:** Campos de entrada estilizados
- **Sidebar:** Navegación lateral responsiva
- **Calendar:** Calendario semanal interactivo

## 📊 Gestión de Estado

### Zustand Store (authStore.ts)
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  syncWithCookies: () => void;
}
```

### TanStack Query
- **Cache Management:** Automático con invalidación
- **Loading States:** Estados de carga optimizados
- **Error Handling:** Manejo centralizado de errores
- **Stale Time:** 5 minutos por defecto

## 🏥 Modelos de Datos

### User (Usuario)
```typescript
interface User {
  id: string;
  dni: string;
  email: string;
  firstName: string;
  lastName: string;
  dayOfBirth: string;
  phone: string | null;
  gender: "MALE" | "FEMALE";
  role: "ADMIN" | "PATIENT" | "DOCTOR";
  isActive: boolean;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
}
```

### Doctor (Doctor)
```typescript
interface Doctor {
  id: string;
  cmp: number;
  isActive: boolean;
  yearsOfExperience?: number | null;
  consultationPrice?: number | null;
  attendedAppointments: number;
  attendedPatients: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
  user?: User;
  specialty?: Specialty;
  clinic?: Clinic;
}
```

### Clinic (Clínica)
```typescript
interface Clinic {
  id: string;
  name: string;
  address: string;
  ubigeoDept: string;
  ubigeoProv: string;
  ubigeoDist: string;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  rooms?: Room[];
  doctors?: Doctor[];
}
```

### Appointment (Cita)
```typescript
interface Appointment {
  id: string;
  status: "PENDING" | "CONFIRMED" | "ATTENDED" | "CANCELLED" | "NO_SHOW";
  reason: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  confirmedAt?: Date;
  cancelledAt?: Date;
  attendedAt?: Date;
  slot?: Slot;
  doctor?: Doctor;
  user?: User;
}
```

## 🔧 Custom Hooks

### useAuth
```typescript
const {
  user,
  isAuthenticated,
  login,
  register,
  logout,
  isLoginLoading,
  isRegisterLoading,
  loginError,
  registerError,
  profile
} = useAuth();
```

### useDoctors
```typescript
const {
  doctors,
  isLoading,
  isError,
  error,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  isCreating,
  isUpdating,
  isDeleting
} = useDoctors();
```

### useAppointments
```typescript
const {
  appointments,
  isLoading,
  isError,
  error
} = useAppointments();
```

## 📱 Páginas y Rutas

### Rutas Públicas
- `/` - Página de inicio
- `/auth/login` - Inicio de sesión
- `/auth/register` - Registro de usuarios
- `/staff-medico` - Página de staff médico

### Rutas Administrativas (`/admin`)
- `/admin/dashboard` - Dashboard principal con estadísticas
- `/admin/doctors` - Gestión de doctores
- `/admin/doctors/new` - Crear nuevo doctor
- `/admin/doctors/[id]` - Detalles del doctor
- `/admin/doctors/[id]/schedule` - Horarios del doctor
- `/admin/clinics` - Gestión de clínicas
- `/admin/clinics/new` - Crear nueva clínica
- `/admin/clinics/[id]` - Detalles de la clínica
- `/admin/clinics/[id]/rooms` - Salas de la clínica
- `/admin/clinics/[id]/rooms/[roomId]` - Detalles de sala
- `/admin/specialties` - Gestión de especialidades
- `/admin/specialties/new` - Crear nueva especialidad
- `/admin/specialties/[id]` - Detalles de especialidad

### Rutas del Doctor (`/doctor`)
- `/doctor/dashboard` - Dashboard del doctor
- `/doctor/appointments` - Citas del doctor

### Rutas del Paciente (`/patient`)
- `/patient/dashboard` - Dashboard del paciente

## 🎯 Funcionalidades Principales

### Dashboard Administrativo
- **Estadísticas en Tiempo Real:**
  - Total de citas
  - Citas del día
  - Ingresos totales
  - Doctores activos
  - Citas por estado (Pendientes, Confirmadas, Atendidas, Canceladas)
- **Acciones Rápidas:**
  - Nueva cita
  - Nuevo doctor
  - Nueva clínica
  - Nueva especialidad
- **Resumen del Sistema:**
  - Clínicas activas
  - Especialidades disponibles
  - Pacientes registrados
  - Rating promedio de doctores
- **Top Doctores:** Lista de doctores mejor calificados
- **Citas Recientes:** Tabla con las últimas citas

### Dashboard del Doctor
- **Estadísticas del Día:**
  - Citas del día
  - Total de pacientes
  - Slots disponibles
  - Tiempo promedio de consulta
- **Calendario Semanal:** Vista de horarios y citas
- **Pacientes Recientes:** Lista de pacientes atendidos

### Dashboard del Paciente
- **Información Personal:** Datos del usuario
- **Calendario de Disponibilidad:** Vista de horarios disponibles

## 🔄 Flujo de Datos

### Autenticación
1. Usuario ingresa credenciales
2. API valida y retorna JWT + datos del usuario
3. Zustand almacena estado de autenticación
4. Cookie se establece para persistencia
5. Middleware verifica token en cada request
6. Redirección automática según rol

### Gestión de Datos
1. Custom hooks manejan llamadas a API
2. TanStack Query cachea respuestas
3. Zustand mantiene estado global
4. Componentes se re-renderizan automáticamente
5. Invalidación de cache en mutaciones

## 🛠️ Configuración y Scripts

### Scripts Disponibles
```json
{
  "dev": "next dev --turbopack -p 4321",
  "build": "next build --turbopack", 
  "start": "next start",
  "lint": "eslint"
}
```

### Variables de Entorno
- `NEXT_PUBLIC_API_URL`: URL del backend (default: http://localhost:3000)

### Configuración de TypeScript
- **Target:** ES2017
- **Module Resolution:** bundler
- **JSX:** preserve
- **Paths:** `@/*` apunta a `./*`

## 🎨 Estilos y Tema

### Configuración de Tailwind
- **Base Color:** neutral
- **CSS Variables:** habilitadas
- **Style:** new-york (shadcn/ui)
- **Icon Library:** lucide

### Clases CSS Personalizadas
- **Glass Effect:** `glass` para efectos de vidrio
- **Input Styles:** Variables CSS para inputs
- **Color System:** Sistema de colores semántico

## 📦 Dependencias Principales

### Producción
- `next@15.5.2` - Framework React
- `react@19.1.0` - Biblioteca de UI
- `react-dom@19.1.0` - DOM renderer
- `@tanstack/react-query@5.85.5` - Data fetching
- `zustand@5.0.8` - State management
- `axios@1.11.0` - HTTP client
- `react-hook-form@7.62.0` - Form handling
- `zod@4.1.5` - Schema validation
- `tailwindcss@4` - CSS framework
- `lucide-react@0.542.0` - Iconos
- `react-big-calendar@1.19.4` - Calendario
- `next-themes@0.4.6` - Tema claro/oscuro
- `sonner@2.0.7` - Notificaciones

### Desarrollo
- `typescript@5` - Tipado estático
- `eslint@9` - Linter
- `@types/node@20` - Tipos de Node.js
- `@types/react@19` - Tipos de React

## 🚀 Características Técnicas

### Optimizaciones
- **Turbopack:** Compilación ultra-rápida
- **App Router:** Routing moderno de Next.js
- **Server Components:** Renderizado en servidor
- **Client Components:** Interactividad en cliente
- **Code Splitting:** Carga bajo demanda

### Seguridad
- **JWT Authentication:** Tokens seguros
- **Cookie Security:** Configuración segura
- **CSRF Protection:** Protección contra CSRF
- **Route Protection:** Middleware de autenticación
- **Input Validation:** Validación con Zod

### Performance
- **React Query:** Cache inteligente
- **Zustand:** Estado ligero
- **Tailwind CSS:** CSS optimizado
- **Image Optimization:** Imágenes optimizadas
- **Bundle Splitting:** División de código

## 🔮 Próximas Funcionalidades

### En Desarrollo
- Sistema de notificaciones en tiempo real
- Integración con sistema de pagos
- Reportes avanzados y analytics
- Chat en vivo entre doctores y pacientes
- Sistema de recordatorios por SMS/Email

### Mejoras Planificadas
- PWA (Progressive Web App)
- Offline support
- Push notifications
- Mobile app con React Native
- Integración con sistemas externos

## 📝 Notas de Desarrollo

### Patrones Utilizados
- **Custom Hooks:** Lógica reutilizable
- **Compound Components:** Componentes compuestos
- **Render Props:** Patrón de renderizado
- **Higher Order Components:** HOCs para funcionalidad común

### Mejores Prácticas
- **TypeScript:** Tipado estricto en todo el proyecto
- **Error Boundaries:** Manejo de errores
- **Loading States:** Estados de carga consistentes
- **Accessibility:** Componentes accesibles
- **Responsive Design:** Diseño móvil-first

### Testing
- **Unit Tests:** Tests unitarios con Jest
- **Integration Tests:** Tests de integración
- **E2E Tests:** Tests end-to-end con Playwright

---

**Última actualización:** Diciembre 2024  
**Mantenido por:** Equipo de desarrollo ClinicaPeru  
**Versión de Node.js requerida:** 18.x o superior  
**Versión de pnpm recomendada:** 8.x o superior
