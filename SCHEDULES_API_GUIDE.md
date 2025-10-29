# Guía Rápida: API de Schedules por Rol

## 🎯 ¿Qué Hook Usar?

### Para Panel de Doctores
```typescript
import { useDoctorSchedules } from '@/hooks/useDoctorSchedules';

// En tu componente
const { schedules, createSchedule, updateSchedule, deleteSchedule } = useDoctorSchedules();
```

**Características:**
- ✅ No necesitas pasar `doctorId`
- ✅ El backend lo obtiene del token JWT automáticamente
- ✅ Solo accede a los horarios del doctor autenticado

### Para Panel de Administradores
```typescript
import { useAdminDoctorSchedules } from '@/hooks/useAdminDoctorSchedules';

// En tu componente
const { schedules, createSchedule, updateSchedule, deleteSchedule } = useAdminDoctorSchedules(doctorId);
```

**Características:**
- ✅ Requiere `doctorId` explícito
- ✅ Puede gestionar horarios de cualquier doctor
- ✅ Incluye funciones adicionales: `reactivateSchedule`, `regenerateSlots`

### Para Vista General de Admin
```typescript
import { useAdminSchedulesGeneral } from '@/hooks/useAdminDoctorSchedules';

// En tu componente
const { schedules } = useAdminSchedulesGeneral({
  doctorId: 'optional-filter',
  isActive: true,
  dayOfWeek: 1
});
```

## 📝 Ejemplos de Uso

### Crear Horario (Doctor)
```typescript
const { createSchedule, isCreating } = useDoctorSchedules();

const handleCreate = () => {
  createSchedule({
    dayOfWeek: 1, // Lunes
    startTime: "09:00",
    endTime: "17:00",
    slotMinutes: 30,
    isActive: true
  });
};
```

### Crear Horario (Admin)
```typescript
const { createSchedule, isCreating } = useAdminDoctorSchedules(doctorId);

const handleCreate = () => {
  createSchedule({
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "17:00",
    slotMinutes: 30,
    isActive: true
  });
};
```

### Actualizar Horario
```typescript
const { updateSchedule, isUpdating } = useDoctorSchedules();

const handleUpdate = (scheduleId: string) => {
  updateSchedule({
    scheduleId,
    payload: {
      startTime: "10:00",
      endTime: "18:00"
    }
  });
};
```

### Eliminar (Desactivar) Horario
```typescript
const { deleteSchedule, isDeleting } = useDoctorSchedules();

const handleDelete = (scheduleId: string) => {
  deleteSchedule(scheduleId);
};
```

### Reactivar Horario (Solo Admin)
```typescript
const { reactivateSchedule, isReactivating } = useAdminDoctorSchedules(doctorId);

const handleReactivate = (scheduleId: string) => {
  reactivateSchedule(scheduleId);
};
```

### Regenerar Slots (Solo Admin)
```typescript
const { regenerateSlots, isRegeneratingSlots } = useAdminDoctorSchedules(doctorId);

const handleRegenerate = () => {
  regenerateSlots();
};
```

## 🔄 Estados de Carga

Todos los hooks proporcionan estados de carga para cada operación:

```typescript
const {
  // Estados de consulta
  isLoading,
  isError,
  error,
  
  // Estados de mutación
  isCreating,
  isUpdating,
  isDeleting,
  
  // Estados de éxito
  isCreated,
  isUpdated,
  isDeleted,
  
  // Errores de mutación
  createError,
  updateError,
  deleteError
} = useDoctorSchedules();
```

## 🎨 Ejemplo Completo en un Componente

```typescript
'use client';

import { useState } from 'react';
import { useDoctorSchedules } from '@/hooks/useDoctorSchedules';
import { Button } from '@/components/ui/button';

export default function MySchedulePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const {
    schedules,
    isLoading,
    createSchedule,
    isCreating,
    updateSchedule,
    isUpdating,
    deleteSchedule,
    isDeleting
  } = useDoctorSchedules();

  const handleCreate = (data) => {
    createSchedule(data, {
      onSuccess: () => {
        setIsModalOpen(false);
        // El hook ya muestra un toast de éxito
      }
    });
  };

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  return (
    <div>
      <h1>Mis Horarios</h1>
      <Button onClick={() => setIsModalOpen(true)}>
        Crear Horario
      </Button>
      
      {schedules.map(schedule => (
        <div key={schedule.id}>
          <p>{schedule.startTime} - {schedule.endTime}</p>
          <Button 
            onClick={() => deleteSchedule(schedule.id)}
            disabled={isDeleting}
          >
            Eliminar
          </Button>
        </div>
      ))}
    </div>
  );
}
```

## ⚠️ Importante

1. **No uses `useSchedules`** - Está deprecado
2. **Doctores:** Nunca envíes `doctorId` manualmente
3. **Admins:** Siempre pasa el `doctorId` al hook
4. **Toasts:** Los hooks ya muestran mensajes de éxito/error automáticamente
5. **Cache:** Los hooks invalidan automáticamente las queries relacionadas

## 🔗 Endpoints del Backend

### Doctores
- `GET /doctor/schedules` - Listar mis horarios
- `POST /doctor/schedules` - Crear horario
- `PUT /doctor/schedules/:id` - Actualizar horario
- `DELETE /doctor/schedules/:id` - Eliminar horario
- `GET /doctor/schedules/statistics/summary` - Estadísticas

### Administradores
- `GET /admin/doctors/:doctorId/schedules` - Listar horarios de un doctor
- `POST /admin/doctors/:doctorId/schedules` - Crear horario para un doctor
- `PUT /admin/doctors/:doctorId/schedules/:id` - Actualizar horario
- `DELETE /admin/doctors/:doctorId/schedules/:id` - Eliminar horario
- `PUT /admin/doctors/:doctorId/schedules/:id/reactivate` - Reactivar horario
- `POST /admin/doctors/:doctorId/schedules/regenerate/slots` - Regenerar slots
- `GET /admin/schedules` - Vista general (con filtros)

## 📚 Más Información

Ver `MIGRATION_SCHEDULES.md` para detalles completos de la migración.
