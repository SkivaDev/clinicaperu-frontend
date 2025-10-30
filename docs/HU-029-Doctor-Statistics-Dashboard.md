# HU-029 — Doctor Statistics Dashboard

## 📊 Resumen de Implementación

Esta historia de usuario implementa un dashboard completo de estadísticas para doctores, permitiéndoles monitorear su desempeño, productividad y actividad médica en tiempo real.

---

## 🎯 Funcionalidades Implementadas

### 1. **Dashboard de Estadísticas** (`/doctor/statistics`)
Página principal que muestra todas las métricas y gráficos del doctor.

### 2. **Métricas Principales (Hero Stats)**
- **Citas Este Mes**: Total de citas atendidas con desglose de canceladas y no-shows
- **Tasa de Ocupación**: Porcentaje de ocupación con barra de progreso visual
  - Verde (≥80%): Excelente ocupación
  - Amarillo (50-79%): Ocupación moderada
  - Rojo (<50%): Baja ocupación
- **Ingresos Estimados**: Cálculo basado en citas atendidas × precio de consulta

### 3. **Gráficos Interactivos**
- **Line Chart**: Citas atendidas en los últimos 6 meses
- **Bar Chart**: Comparación de estados (Atendidas vs Canceladas vs No-shows)

### 4. **Métricas Generales**
- **Pacientes Únicos**: Total histórico de pacientes atendidos
- **Rating Promedio**: Calificación promedio del doctor (con estrellas visuales)
- **Tasa de No-Show**: Porcentaje de pacientes que no asistieron

### 5. **Próximas Citas**
Lista de las próximas citas programadas en los siguientes 7 días con:
- Nombre del paciente
- Fecha y hora
- Motivo de consulta

### 6. **Selector de Rango de Fechas**
Permite filtrar estadísticas por:
- Este Mes
- Últimos 3 Meses
- Últimos 6 Meses

### 7. **Características Adicionales**
- ✅ Auto-refresh cada 5 minutos
- ✅ Loading states con skeletons
- ✅ Responsive design (mobile-first)
- ✅ Botón "Exportar PDF" (placeholder para implementación futura)
- ✅ Manejo de errores
- ✅ Estados vacíos informativos

---

## 🏗️ Arquitectura de Componentes

### Tipos TypeScript
**Archivo**: `types/statistics.ts`

```typescript
interface DoctorStatistics {
  thisMonth: {
    attended: number;
    cancelled: number;
    noShows: number;
    occupationRate: number;
    estimatedRevenue: number;
  };
  lastSixMonths: {
    attendedByMonth: MonthlyData[];
    noShowRateByMonth: MonthlyNoShowRate[];
  };
  general: {
    totalUniquePatients: number;
    averageRating: number;
    upcomingAppointments: UpcomingAppointment[];
  };
}
```

### Hook Personalizado
**Archivo**: `hooks/useDoctorStatistics.ts`

```typescript
const { statistics, isLoading, isError, error, refetch } = useDoctorStatistics({
  dateRange: 'THIS_MONTH'
});
```

**Características**:
- Cache de 5 minutos (staleTime)
- Auto-refresh cada 5 minutos (refetchInterval)
- Integración con React Query
- Tipado completo con TypeScript

### Componentes Reutilizables

#### 1. **StatCard** (`components/doctor/StatCard.tsx`)
Card reutilizable para mostrar métricas individuales.

```tsx
<StatCard
  title="Citas Este Mes"
  value={28}
  icon={Calendar}
  description="5 canceladas, 2 no shows"
/>
```

**Props**:
- `title`: Título de la métrica
- `value`: Valor numérico o string
- `icon`: Icono de Lucide React
- `description`: Descripción opcional
- `trend`: Tendencia con indicador positivo/negativo

#### 2. **AppointmentsChart** (`components/doctor/AppointmentsChart.tsx`)
Gráfico de líneas para mostrar citas atendidas por mes.

```tsx
<AppointmentsChart data={lastSixMonths.attendedByMonth} />
```

**Características**:
- Usa Recharts (LineChart)
- Responsive
- Tooltips informativos
- Colores adaptativos al tema (claro/oscuro)

#### 3. **StatusComparisonChart** (`components/doctor/StatusComparisonChart.tsx`)
Gráfico de barras para comparar estados de citas.

```tsx
<StatusComparisonChart
  attended={28}
  cancelled={5}
  noShows={2}
/>
```

**Características**:
- Usa Recharts (BarChart)
- Colores semánticos:
  - Verde: Atendidas
  - Amarillo: Canceladas
  - Rojo: No Shows
- Bordes redondeados en barras

#### 4. **UpcomingAppointmentsList** (`components/doctor/UpcomingAppointmentsList.tsx`)
Lista de próximas citas con información detallada.

```tsx
<UpcomingAppointmentsList appointments={upcomingAppointments} />
```

**Características**:
- Estado vacío informativo
- Formato de fecha en español
- Iconos visuales
- Hover effects

#### 5. **DateRangeSelector** (`components/doctor/DateRangeSelector.tsx`)
Selector de rango de fechas con tabs.

```tsx
<DateRangeSelector 
  value={dateRange} 
  onChange={setDateRange} 
/>
```

#### 6. **StatisticsSkeleton** (`components/doctor/StatisticsSkeleton.tsx`)
Skeleton loader para estado de carga.

```tsx
{isLoading && <StatisticsSkeleton />}
```

### Componentes UI Base

#### **Progress** (`components/ui/progress.tsx`)
Barra de progreso para mostrar porcentajes.

```tsx
<Progress 
  value={75} 
  indicatorClassName="bg-green-600"
/>
```

#### **Skeleton** (`components/ui/skeleton.tsx`)
Componente base para loading states.

```tsx
<Skeleton className="h-8 w-64" />
```

---

## 📡 Integración con Backend

### Endpoint Esperado
```
GET /doctors/statistics?dateRange=THIS_MONTH
```

### Headers
```
Authorization: Bearer {JWT_TOKEN}
```

### Response Esperado
```json
{
  "data": {
    "thisMonth": {
      "attended": 28,
      "cancelled": 5,
      "noShows": 2,
      "occupationRate": 75.5,
      "estimatedRevenue": 2800.00
    },
    "lastSixMonths": {
      "attendedByMonth": [
        { "month": "May", "count": 25 },
        { "month": "Jun", "count": 30 },
        { "month": "Jul", "count": 28 },
        { "month": "Aug", "count": 32 },
        { "month": "Sep", "count": 27 },
        { "month": "Oct", "count": 28 }
      ],
      "noShowRateByMonth": [
        { "month": "May", "rate": 5.2 },
        { "month": "Jun", "rate": 3.8 }
      ]
    },
    "general": {
      "totalUniquePatients": 156,
      "averageRating": 4.7,
      "upcomingAppointments": [
        {
          "id": "uuid",
          "patientName": "Juan Pérez",
          "date": "2025-10-31T00:00:00.000Z",
          "time": "10:00",
          "reason": "Consulta general"
        }
      ]
    }
  }
}
```

---

## 🎨 Diseño y Estilos

### Paleta de Colores

#### Modo Claro
- **Primary**: `hsl(var(--primary))` - Azul principal
- **Success**: `hsl(142, 76%, 36%)` - Verde para atendidas
- **Warning**: `hsl(48, 96%, 53%)` - Amarillo para canceladas
- **Destructive**: `hsl(0, 84%, 60%)` - Rojo para no-shows
- **Muted**: `hsl(var(--muted))` - Gris para fondos

#### Modo Oscuro
- **Success**: `hsl(142, 76%, 45%)` - Verde más claro
- **Warning**: `hsl(48, 96%, 60%)` - Amarillo más claro
- **Destructive**: `hsl(0, 84%, 65%)` - Rojo más claro

### Responsive Breakpoints
- **Mobile**: < 768px (1 columna)
- **Tablet**: 768px - 1024px (2 columnas)
- **Desktop**: > 1024px (3 columnas para hero stats)

---

## 🚀 Cómo Usar

### 1. Acceso a la Página
```
Navegar a: /doctor/statistics
```

### 2. Cambiar Rango de Fechas
```tsx
// El usuario puede seleccionar entre:
- Este Mes (THIS_MONTH)
- Últimos 3 Meses (LAST_3_MONTHS)
- Últimos 6 Meses (LAST_6_MONTHS)
```

### 3. Exportar PDF (Próximamente)
```tsx
// Click en el botón "Exportar PDF"
// Actualmente muestra un alert placeholder
```

### 4. Auto-refresh
```tsx
// Las estadísticas se actualizan automáticamente cada 5 minutos
// No requiere acción del usuario
```

---

## 🔧 Configuración

### Dependencias Instaladas
```json
{
  "recharts": "^3.3.0"
}
```

### Instalación
```bash
pnpm add recharts
```

---

## 📝 Notas Técnicas

### Cache y Performance
- **staleTime**: 5 minutos - Los datos se consideran frescos durante 5 minutos
- **refetchInterval**: 5 minutos - Auto-refresh en background
- **Response time objetivo**: < 500ms (depende del backend)

### Optimizaciones
- Uso de `useMemo` para cálculos derivados
- Lazy loading de gráficos con Recharts
- Skeletons para mejorar UX durante carga
- Responsive containers para gráficos

### Manejo de Errores
- Error boundary a nivel de página
- Mensajes de error informativos
- Fallback UI cuando no hay datos

### Accesibilidad
- Iconos con significado semántico
- Colores con suficiente contraste
- Textos descriptivos
- Navegación por teclado

---

## 🧪 Testing

### Tests Recomendados

#### Unit Tests
```typescript
// useDoctorStatistics hook
- Debe hacer fetch de estadísticas correctamente
- Debe manejar errores
- Debe actualizar cache cada 5 minutos

// Componentes
- StatCard debe renderizar correctamente
- Charts deben mostrar datos
- UpcomingAppointmentsList debe manejar lista vacía
```

#### E2E Tests
```typescript
// Flujo completo
- Doctor puede acceder a /doctor/statistics
- Gráficos renderizan correctamente
- Selector de fechas funciona
- Auto-refresh actualiza datos
```

---

## 🔮 Mejoras Futuras

1. **Exportar PDF**: Implementar generación real de PDF con estadísticas
2. **Filtros Avanzados**: Por clínica, especialidad, etc.
3. **Comparación de Períodos**: Comparar mes actual vs anterior
4. **Notificaciones**: Alertas cuando métricas caen por debajo de umbrales
5. **Gráficos Adicionales**: Pie charts, heat maps, etc.
6. **Exportar Excel**: Descargar datos en formato Excel
7. **Compartir Estadísticas**: Generar link compartible

---

## 👥 Roles Afectados

- **Doctor**: Usuario principal que consume esta funcionalidad

---

## ✅ Definición de Hecho

- ✅ Frontend: Dashboard renderiza correctamente
- ✅ Frontend: Gráficos funcionan con Recharts
- ✅ Frontend: Auto-refresh implementado
- ✅ Frontend: Responsive design
- ✅ Frontend: Loading states con skeletons
- ✅ Frontend: Manejo de errores
- ✅ Frontend: Selector de rango de fechas
- ✅ Código limpio y bien documentado
- ✅ Componentes reutilizables
- ✅ TypeScript con tipado completo
- ⏳ Backend: Endpoint pendiente de implementación
- ⏳ Tests E2E pendientes

---

## 📚 Referencias

- [Recharts Documentation](https://recharts.org/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Shadcn/ui Components](https://ui.shadcn.com/)
- [Lucide Icons](https://lucide.dev/)

---

**Fecha de Implementación**: 30 de Octubre, 2025  
**Versión**: 1.0.0  
**Estado**: ✅ Completado (Frontend)
