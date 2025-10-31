# Availability Components

Componentes especializados para el sistema de búsqueda y reserva de citas médicas en ClinicaPerú.

## 🎯 Objetivo

Estos componentes implementan una experiencia UX optimizada para pacientes que buscan reservar citas médicas, siguiendo las mejores prácticas de clínicas reales.

## 📦 Componentes

### 1. SearchHero

Hero section con búsqueda rápida de especialidades médicas.

**Uso:**
```tsx
import { SearchHero } from '@/components/availability/SearchHero';

<SearchHero
  specialties={specialties}
  onSelectSpecialty={handleSpecialtySelect}
  selectedSpecialtyId={filters.specialtyId}
/>
```

**Props:**
- `specialties: Specialty[]` - Lista de especialidades disponibles
- `onSelectSpecialty: (specialtyId: string) => void` - Callback al seleccionar especialidad
- `selectedSpecialtyId?: string` - ID de especialidad seleccionada actualmente

**Características:**
- Botones rápidos para especialidades comunes (Cardiología, Neurología, etc.)
- Diseño gradient atractivo con iconos
- Cards informativas sobre el servicio
- Responsive design

---

### 2. SpecialtyCard

Card para mostrar especialidades médicas con estadísticas.

**Uso:**
```tsx
import { SpecialtyCard } from '@/components/availability/SpecialtyCard';

<SpecialtyCard
  specialty={specialty}
  doctorCount={10}
  nextAvailableSlot="2024-01-15T10:00:00Z"
  onSelect={handleSelect}
/>
```

**Props:**
- `specialty: Specialty` - Especialidad médica
- `doctorCount: number` - Cantidad de doctores disponibles
- `nextAvailableSlot?: string | null` - Fecha del próximo slot disponible
- `onSelect: (specialtyId: string) => void` - Callback al seleccionar

**Características:**
- Iconos automáticos por tipo de especialidad
- Badge con cantidad de doctores
- Indicador de disponibilidad inmediata
- Animaciones hover
- Responsive

---

### 3. DoctorCard

Card detallada para mostrar información de doctores.

**Uso:**
```tsx
import { DoctorCard } from '@/components/availability/DoctorCard';

<DoctorCard
  doctor={doctor}
  nextAvailableSlot={nextSlot}
  onViewSchedule={handleViewSchedule}
  onBookNow={handleBookNow}
/>
```

**Props:**
- `doctor: PublicDoctor` - Información del doctor
- `nextAvailableSlot?: { id, startAt, endAt } | null` - Próximo slot disponible
- `onViewSchedule: (doctorId: string) => void` - Ver todos los horarios
- `onBookNow?: (doctorId: string, slotId: string) => void` - Reservar inmediatamente

**Características:**
- Avatar o iniciales del doctor
- Badge de especialidad
- Rating con estrellas
- Años de experiencia
- Precio de consulta
- CMP (Colegio Médico del Perú)
- Clínica donde atiende
- Próximo slot disponible destacado
- Badge animado de disponibilidad
- Estadísticas de pacientes atendidos

---

### 4. NextAvailableList

Lista de próximos slots disponibles ordenados cronológicamente.

**Uso:**
```tsx
import { NextAvailableList } from '@/components/availability/NextAvailableList';

<NextAvailableList
  slots={nextSlots}
  onBookSlot={handleBook}
  isLoading={loading}
/>
```

**Props:**
- `slots: CalendarSlot[]` - Lista de slots disponibles
- `onBookSlot: (slot: CalendarSlot) => void` - Callback al reservar
- `isLoading?: boolean` - Estado de carga

**Características:**
- Formato inteligente de fechas (Hoy, Mañana, día específico)
- Muestra doctor, especialidad y clínica
- Duración de la consulta
- Botón de reserva rápida
- Skeleton loading states
- Empty state

---

### 5. FiltersBar

Barra de filtros avanzados para búsqueda de disponibilidad.

**Uso:**
```tsx
import { FiltersBar, Filters } from '@/components/availability/FiltersBar';

const [filters, setFilters] = useState<Filters>({
  specialtyId: '',
  search: '',
  priceRange: [0, 1000],
  timeOfDay: 'all',
  date: '',
});

<FiltersBar
  specialties={specialties}
  filters={filters}
  onFiltersChange={setFilters}
  onClear={clearFilters}
  isCompact={true}
/>
```

**Props:**
- `specialties: Specialty[]` - Especialidades para filtrar
- `filters: Filters` - Estado actual de filtros
- `onFiltersChange: (filters: Filters) => void` - Callback al cambiar filtros
- `onClear: () => void` - Limpiar todos los filtros
- `isCompact?: boolean` - Modo compacto (colapsable)

**Filters Type:**
```typescript
interface Filters {
  specialtyId: string;      // ID de especialidad
  search: string;           // Búsqueda por nombre de doctor
  priceRange: [number, number]; // Rango de precio (no implementado visualmente aún)
  timeOfDay: 'all' | 'morning' | 'afternoon' | 'evening'; // Horario
  date: string;            // Fecha específica (ISO)
}
```

**Características:**
- Dropdown de especialidades
- Búsqueda por nombre de doctor
- Filtro por horario (Mañana, Tarde, Noche)
- Selector de fecha específica
- Contador de filtros activos
- Badges de filtros activos (removibles)
- Modo compacto para móviles
- Animaciones suaves

---

## 🎨 Sistema de Colores

Los componentes usan el sistema de colores definido en `globals.css`:

### Tema Claro
- **Primary**: Indigo 600 - Acciones principales
- **Info**: Azul suave - Información
- **Success**: Verde suave - Disponibilidad
- **Warning**: Amarillo suave - Advertencias
- **Error**: Rojo suave - Errores

### Tema Oscuro
- **Primary**: Verde brillante
- **Info**: Azul brillante
- **Success**: Verde brillante
- **Warning**: Amarillo brillante
- **Error**: Rojo brillante

## 🚀 Flujo de Usuario Recomendado

```
1. Usuario llega a /patient/availability
   ↓
2. Ve SearchHero con especialidades comunes
   ↓
3. Selecciona especialidad → Tab "Por Doctor"
   ↓
4. Ve DoctorCards filtrados por especialidad
   ↓
5. Opción A: Click "Reservar Ahora" (si hay slot inmediato)
   Opción B: Click "Ver Horarios" → Tab "Calendario"
   ↓
6. Selecciona slot específico
   ↓
7. BookingModal → Completa formulario
   ↓
8. Confirmación y redirección a /patient/appointments
```

## 📱 Responsive Design

Todos los componentes son completamente responsive:

- **Mobile (< 768px)**: Layout vertical, filtros en drawer
- **Tablet (768px - 1024px)**: Grid de 2 columnas
- **Desktop (> 1024px)**: Grid de 3 columnas, filtros siempre visibles

## 🎭 Animaciones

Las animaciones están definidas en `globals.css`:

- `animate-slide-up`: Entrada desde abajo
- `animate-slide-down`: Entrada desde arriba
- `animate-fade-in`: Fade in suave

Delays progresivos para efecto de cascada:
```tsx
<Card style={{animationDelay: '0.1s'}}>
```

## 🔧 Dependencias

- `react`: ^18.x
- `next`: ^14.x
- `lucide-react`: Iconos
- `date-fns`: Manejo de fechas
- `@radix-ui/*`: Componentes base (tabs, dropdown, etc.)
- `class-variance-authority`: Variantes de estilos
- `tailwindcss`: Estilos

## 📝 Notas de Implementación

1. **Compatibilidad con Backend**: Los componentes asumen que existe:
   - `/public/specialties` endpoint
   - `/public/doctors?specialtyId=...` endpoint
   - `/calendar/events?status=FREE` endpoint

2. **Tipos**: Todos los tipos están definidos en:
   - `@/types/specialty`
   - `@/types/doctor`
   - `@/types/calendar`

3. **Hooks utilizados**:
   - `usePublicSpecialties()`
   - `usePublicDoctors(filters)`
   - `useCalendar(params)`
   - `useAppointmentMutations()`

## 🐛 Troubleshooting

### "specialty.id is not defined"
- El tipo `CalendarSlot.doctor.specialty` solo tiene `name`, no `id`
- Solución: Comparar por nombre y buscar el ID en la lista de especialidades

### "Image optimization error"
- Asegúrate de que los dominios de imágenes estén en `next.config.js`
- O usa `<div>` con iniciales si no hay imagen

### "Timezone issues"
- Usa `date-fns` con locale `es` para formato correcto
- `parseISO` para strings del backend
- `format` para mostrar al usuario

## 🎯 Mejoras Futuras

- [ ] Filtro de precio con slider visual
- [ ] Filtro por idioma del doctor
- [ ] Filtro por ubicación/clínica
- [ ] Vista de mapa con doctores cercanos
- [ ] Integración con favoritos
- [ ] Historial de búsquedas
- [ ] Notificaciones push de nuevos slots
- [ ] Lista de espera automática

## 📄 Licencia

Propiedad de ClinicaPerú - Uso interno solamente.

