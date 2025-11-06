# HU-027 — Patient My Doctors

## 📋 Resumen

Implementación completa de la funcionalidad "Mis Doctores" para pacientes. Esta feature permite a los pacientes ver una lista de doctores que los han atendido anteriormente, facilitando la continuidad en su atención médica y la posibilidad de volver a reservar con ellos fácilmente.

## 🎯 Objetivo

Proporcionar a los pacientes una vista consolidada de su historial médico a través de los doctores que los han atendido, mostrando estadísticas personalizadas de su relación con cada profesional de la salud.

## ✅ Funcionalidades Implementadas

### 1. **Tipos TypeScript** (`types/doctor.ts`)

Se agregó el tipo `MyDoctor` que extiende la información básica del doctor con estadísticas personalizadas:

```typescript
export interface MyDoctor {
  id: string;
  cmp: number;
  yearsOfExperience: number | null;
  consultationPrice: number | null;
  rating: number;
  user: {
    firstName: string;
    lastName: string;
    profileImage: string | null;
  };
  specialty: {
    id: string;
    name: string;
  };
  clinic: {
    id: string;
    name: string;
    address: string;
  };
  stats: {
    totalAppointments: number;
    attendedAppointments: number;
    lastAppointmentDate: string;
  };
}
```

### 2. **Hook Custom** (`hooks/useMyDoctors.ts`)

Hook que consume el endpoint `/patients/my-doctors` usando React Query:

**Características:**
- ✅ Caché de 5 minutos (staleTime)
- ✅ Retry automático (2 intentos)
- ✅ Tipado completo con TypeScript
- ✅ Manejo de estados: loading, error, success
- ✅ Función refetch para recargar datos

**Uso:**
```typescript
const { doctors, isLoading, isError, error, refetch } = useMyDoctors();
```

### 3. **Componente EmptyState** (`components/ui/EmptyState.tsx`)

Componente reutilizable para mostrar estados vacíos en toda la aplicación.

**Props:**
- `icon`: Icono de Lucide React
- `title`: Título del mensaje
- `description`: Descripción detallada
- `actionLabel`: (Opcional) Texto del botón de acción
- `onAction`: (Opcional) Función al hacer clic en el botón

**Características:**
- ✅ Diseño centrado y responsive
- ✅ Soporte para tema claro/oscuro
- ✅ Animaciones suaves
- ✅ Botón de acción opcional

**Ejemplo de uso:**
```tsx
<EmptyState
  icon={UserCheck}
  title="Aún no tienes historial médico"
  description="No has tenido citas confirmadas o atendidas..."
  actionLabel="Buscar Doctores"
  onAction={() => router.push('/patient/search-doctors')}
/>
```

### 4. **Componente MyDoctorCard** (`components/patient/MyDoctorCard.tsx`)

Card especializado para mostrar doctores del historial del paciente.

**Características:**
- ✅ Avatar con foto o iniciales
- ✅ Badge de verificación (CheckCircle)
- ✅ Rating con estrellas visuales
- ✅ Información del doctor: nombre, especialidad, CMP
- ✅ Estadísticas personalizadas:
  - Total de consultas realizadas
  - Citas atendidas
  - Última cita (formato relativo: "hace 2 meses")
- ✅ Información de clínica y experiencia
- ✅ Botón "Ver Disponibilidad" con color success
- ✅ Animaciones hover
- ✅ Border izquierdo verde (success) para diferenciarlo de DoctorCard

**Diferencias con DoctorCard:**
- Color de acento: verde (success) vs azul (primary)
- Badge de verificación en el avatar
- Muestra estadísticas personalizadas del paciente
- Enfoque en continuidad de atención

### 5. **Página My Doctors** (`app/patient/my-doctors/page.tsx`)

Página principal de la funcionalidad.

**Estados implementados:**

#### 🔄 Loading State
- Skeletons animados para header, stats y cards
- No usa spinner simple, sino placeholders realistas

#### ❌ Error State
- Card con mensaje de error
- Botón "Reintentar" con función refetch
- Icono AlertCircle en rojo

#### 📭 Empty State
- Usa el componente EmptyState
- Mensaje: "Aún no tienes historial médico"
- Botón CTA: "Buscar Doctores" → `/patient/search-doctors`

#### ✅ Success State
- Header con título gradient (success → info)
- Card de estadísticas con total de doctores
- Grid responsive: 1 col (mobile), 2 cols (tablet), 3 cols (desktop)
- Animaciones escalonadas en las cards
- Botón "Buscar más doctores" en el header
- Card informativo sobre continuidad de atención

## 🎨 Diseño y UX

### Colores Utilizados

**Tema Claro:**
- `success`: Verde para elementos principales (#10b981 aproximadamente)
- `info`: Azul para elementos secundarios
- `muted`: Grises para fondos y texto secundario
- `warning`: Amarillo para estrellas de rating

**Tema Oscuro:**
- Los mismos colores con ajustes automáticos de contraste
- Fondos con opacidad reducida para mejor legibilidad

### Animaciones

```css
/* Definidas en globals.css */
.animate-slide-down  /* Desliza desde arriba */
.animate-slide-up    /* Desliza desde abajo */
.animate-fade-in     /* Aparece con fade */
```

### Responsive Design

- **Mobile (< 768px):** 1 columna
- **Tablet (768px - 1024px):** 2 columnas
- **Desktop (> 1024px):** 3 columnas

## 🔗 Integración con el Backend

### Endpoint Esperado

```
GET /patients/my-doctors
```

**Headers:**
- `Authorization`: Cookie con JWT (automático con `withCredentials: true`)

**Response:**
```json
{
  "statusCode": 200,
  "message": "Doctores obtenidos exitosamente",
  "data": [
    {
      "id": "uuid",
      "cmp": 123456,
      "yearsOfExperience": 10,
      "consultationPrice": 150.00,
      "rating": 4.8,
      "user": {
        "firstName": "Juan",
        "lastName": "Pérez",
        "profileImage": "https://..."
      },
      "specialty": {
        "id": "uuid",
        "name": "Cardiología"
      },
      "clinic": {
        "id": "uuid",
        "name": "Clínica San Juan",
        "address": "Av. Principal 123"
      },
      "stats": {
        "totalAppointments": 5,
        "attendedAppointments": 4,
        "lastAppointmentDate": "2024-10-15T10:00:00Z"
      }
    }
  ]
}
```

## 📁 Estructura de Archivos

```
clinicaperu-frontend/
├── app/
│   └── patient/
│       └── my-doctors/
│           └── page.tsx                 # Página principal
├── components/
│   ├── patient/
│   │   └── MyDoctorCard.tsx            # Card de doctor
│   └── ui/
│       └── EmptyState.tsx              # Estado vacío reutilizable
├── hooks/
│   └── useMyDoctors.ts                 # Hook para API
├── types/
│   └── doctor.ts                       # Tipo MyDoctor agregado
└── HU-027-MY-DOCTORS.md               # Esta documentación
```

## 🚀 Cómo Usar

### Para Desarrolladores

1. **Importar el hook:**
```tsx
import { useMyDoctors } from '@/hooks/useMyDoctors';
```

2. **Usar en un componente:**
```tsx
const { doctors, isLoading, isError, refetch } = useMyDoctors();
```

3. **Renderizar las cards:**
```tsx
{doctors.map(doctor => (
  <MyDoctorCard key={doctor.id} doctor={doctor} />
))}
```

### Para Usuarios (Pacientes)

1. Iniciar sesión como paciente
2. Navegar a **"Mis Doctores"** desde el sidebar
3. Ver la lista de doctores que te han atendido
4. Hacer clic en **"Ver Disponibilidad"** para agendar nueva cita
5. Si no hay doctores, usar el botón **"Buscar Doctores"**

## 🔐 Seguridad

- ✅ Autenticación mediante JWT en cookies (httpOnly)
- ✅ El backend valida que el usuario sea un PATIENT
- ✅ Solo se muestran doctores del paciente autenticado
- ✅ No se expone información sensible en el frontend

## 📊 Performance

- ✅ Caché de 5 minutos en React Query
- ✅ Lazy loading de imágenes
- ✅ Animaciones con CSS (hardware accelerated)
- ✅ Grid responsive con CSS Grid
- ✅ Componentes optimizados con React.memo (si es necesario)

## 🧪 Testing Recomendado

### Tests E2E (Playwright/Cypress)

```typescript
test('Patient can view their doctors', async ({ page }) => {
  await page.goto('/patient/my-doctors');
  await expect(page.getByText('Mis Doctores')).toBeVisible();
  await expect(page.getByRole('button', { name: /Ver Disponibilidad/i })).toBeVisible();
});

test('Empty state shows correctly', async ({ page }) => {
  // Mock empty response
  await page.goto('/patient/my-doctors');
  await expect(page.getByText('Aún no tienes historial médico')).toBeVisible();
  await expect(page.getByRole('button', { name: /Buscar Doctores/i })).toBeVisible();
});

test('Click on Ver Disponibilidad navigates correctly', async ({ page }) => {
  await page.goto('/patient/my-doctors');
  await page.getByRole('button', { name: /Ver Disponibilidad/i }).first().click();
  await expect(page).toHaveURL(/\/patient\/availability\?doctorId=/);
});
```

### Tests Unitarios (Jest/Vitest)

```typescript
describe('useMyDoctors', () => {
  it('should fetch doctors successfully', async () => {
    const { result } = renderHook(() => useMyDoctors());
    await waitFor(() => expect(result.current.doctors).toHaveLength(3));
  });
});

describe('MyDoctorCard', () => {
  it('should render doctor information', () => {
    render(<MyDoctorCard doctor={mockDoctor} />);
    expect(screen.getByText(/Dr. Juan Pérez/i)).toBeInTheDocument();
  });
});
```

## 🐛 Troubleshooting

### Error: "No se pudieron cargar los doctores"

**Causas posibles:**
1. Backend no está corriendo
2. Endpoint `/patients/my-doctors` no implementado
3. Usuario no autenticado
4. CORS no configurado correctamente

**Solución:**
- Verificar que el backend esté corriendo en `http://localhost:3000`
- Verificar que el usuario tenga rol PATIENT
- Revisar la consola del navegador para errores específicos

### Las imágenes no cargan

**Solución:**
- Verificar que las URLs de `profileImage` sean válidas
- Agregar el dominio a `next.config.ts` en `images.domains`

### Animaciones no funcionan

**Solución:**
- Verificar que las clases de animación estén definidas en `globals.css`
- Verificar que Tailwind esté configurado correctamente

## 🔄 Próximas Mejoras

- [ ] Filtros por especialidad
- [ ] Ordenamiento (por fecha, rating, consultas)
- [ ] Búsqueda por nombre
- [ ] Paginación si hay muchos doctores
- [ ] Exportar historial a PDF
- [ ] Notificaciones cuando un doctor favorito tiene disponibilidad

## 📝 Notas Técnicas

### Dependencias Utilizadas

```json
{
  "date-fns": "^3.x.x",        // Para formatear fechas
  "@tanstack/react-query": "^5.x.x",  // Para manejo de estado server
  "lucide-react": "^0.x.x",    // Para iconos
  "next": "^14.x.x"            // Framework
}
```

### Formato de Fechas

Se usa `date-fns` con locale español para mostrar fechas relativas:
- "hace 2 días"
- "hace 3 meses"
- "hace 1 año"

### Componentes Reutilizables

El componente `EmptyState` puede usarse en otras partes de la aplicación:
- Lista de citas vacía
- Lista de pagos vacía
- Historial médico vacío
- etc.

## 📞 Soporte

Para dudas o problemas con esta implementación, contactar al equipo de desarrollo o revisar la documentación del proyecto principal.

---

**Fecha de implementación:** Octubre 2024  
**Versión:** 1.0.0  
**Estado:** ✅ Completado
