# Migración de Schedules API - Frontend

## 📋 Resumen de Cambios

Se ha completado la migración del frontend para usar los nuevos controladores de schedules separados por rol del backend.

## ✅ Archivos Creados

### 1. `hooks/useDoctorSchedules.ts`
Hook para que los doctores gestionen su propia agenda sin necesidad de enviar `doctorId`.

**Características:**
- ✅ No requiere `doctorId` - se obtiene automáticamente del token JWT
- ✅ Endpoints: `/doctor/schedules/*`
- ✅ Operaciones: GET, POST, PUT, DELETE
- ✅ Incluye estadísticas: `/doctor/schedules/statistics/summary`

**Uso:**
```typescript
const {
  schedules,
  isLoading,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  statistics
} = useDoctorSchedules();

// Crear horario (sin doctorId)
createSchedule({
  dayOfWeek: 1,
  startTime: "09:00",
  endTime: "17:00",
  slotMinutes: 30
});
```

### 2. `hooks/useAdminDoctorSchedules.ts`
Hook para que los administradores gestionen la agenda de cualquier doctor.

**Características:**
- ✅ Requiere `doctorId` explícito en la URL
- ✅ Endpoints: `/admin/doctors/:doctorId/schedules/*`
- ✅ Operaciones: GET, POST, PUT, DELETE, REACTIVATE, REGENERATE_SLOTS
- ✅ Incluye estadísticas por doctor
- ✅ Hook adicional `useAdminSchedulesGeneral` para vista general

**Uso:**
```typescript
const {
  schedules,
  isLoading,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  reactivateSchedule,
  regenerateSlots
} = useAdminDoctorSchedules(doctorId);

// Crear horario para un doctor específico
createSchedule({
  dayOfWeek: 1,
  startTime: "09:00",
  endTime: "17:00",
  slotMinutes: 30
});
```

## 🔄 Archivos Modificados

### 1. `app/doctor/availability/page.tsx`
**Cambios:**
- ❌ Removido: `useAuth` para obtener `doctorId`
- ❌ Removido: `useSchedules(doctorId)`
- ✅ Agregado: `useDoctorSchedules()`
- ✅ Simplificado: Ya no se pasa `doctorId` en las mutaciones

**Antes:**
```typescript
const { user } = useAuth();
const doctorId = user?.id;
const { schedules, createSchedule } = useSchedules(doctorId);

createSchedule({ ...data, doctorId });
```

**Después:**
```typescript
const { schedules, createSchedule } = useDoctorSchedules();

createSchedule(data); // Sin doctorId
```

### 2. `app/admin/doctors/[id]/schedule/page.tsx`
**Cambios:**
- ❌ Removido: `useSchedules(doctorId)`
- ✅ Agregado: `useAdminDoctorSchedules(doctorId)`
- ✅ Actualizado: Lógica de guardado para usar mutaciones individuales

**Antes:**
```typescript
const { schedules, updateSchedules } = useSchedules(doctorId);

await updateSchedules({ schedules: schedulesToSave });
```

**Después:**
```typescript
const { 
  schedules, 
  createSchedule, 
  updateSchedule 
} = useAdminDoctorSchedules(doctorId);

// Lógica para crear/actualizar individualmente
```

## 🗂️ Archivos Legacy (Mantenidos para Referencia)

### `hooks/useSchedules.ts`
- ⚠️ **DEPRECADO** - No eliminar aún por si hay referencias no detectadas
- Este hook usa los endpoints legacy `/schedules`
- Eventualmente se eliminará cuando se confirme que no hay dependencias

## 🔐 Mejoras de Seguridad

### Para Doctores
1. **Antes:** El frontend enviaba `doctorId` explícitamente
   - ❌ Riesgo: El doctor podría manipular el ID para acceder a datos de otros
   
2. **Ahora:** El backend identifica al doctor desde el token JWT
   - ✅ Seguro: Imposible acceder a datos de otros doctores
   - ✅ Más limpio: Menos parámetros en el frontend

### Para Administradores
1. **Antes:** Query params `?doctorId=xxx`
   - ❌ Menos RESTful
   
2. **Ahora:** URL resource path `/admin/doctors/:doctorId/schedules`
   - ✅ Más RESTful
   - ✅ Mejor jerarquía de recursos
   - ✅ Separación clara de privilegios

## 📊 Comparación de Endpoints

| Operación | Doctor (Antes) | Doctor (Ahora) | Admin (Antes) | Admin (Ahora) |
|-----------|----------------|----------------|---------------|---------------|
| Listar | `GET /schedules?doctorId=xxx` | `GET /doctor/schedules` | `GET /schedules?doctorId=xxx` | `GET /admin/doctors/:id/schedules` |
| Crear | `POST /schedules` + doctorId | `POST /doctor/schedules` | `POST /schedules` + doctorId | `POST /admin/doctors/:id/schedules` |
| Actualizar | `PUT /schedules/:id` | `PUT /doctor/schedules/:id` | `PUT /schedules/:id` | `PUT /admin/doctors/:id/schedules/:id` |
| Eliminar | `DELETE /schedules/:id` | `DELETE /doctor/schedules/:id` | `DELETE /schedules/:id` | `DELETE /admin/doctors/:id/schedules/:id` |
| Reactivar | ❌ No disponible | ❌ No disponible | ❌ No disponible | `PUT /admin/doctors/:id/schedules/:id/reactivate` |
| Regenerar Slots | ❌ No disponible | ❌ No disponible | ❌ No disponible | `POST /admin/doctors/:id/schedules/regenerate/slots` |

## 🧪 Testing

### Probar como Doctor
1. Login como doctor
2. Ir a `/doctor/availability`
3. Crear/editar/eliminar horarios
4. Verificar que no se envía `doctorId` en las peticiones
5. Verificar que solo se ven los propios horarios

### Probar como Admin
1. Login como admin
2. Ir a `/admin/doctors/[id]/schedule`
3. Crear/editar/eliminar horarios de cualquier doctor
4. Verificar que el `doctorId` está en la URL
5. Probar regenerar slots y reactivar horarios

## 🔍 Verificación de Migración

### Checklist
- ✅ Hook `useDoctorSchedules` creado
- ✅ Hook `useAdminDoctorSchedules` creado
- ✅ Página doctor actualizada
- ✅ Página admin actualizada
- ✅ Componentes no requieren cambios (usan props de Schedule)
- ✅ No hay referencias directas a endpoints legacy en componentes activos

### Archivos que NO requirieron cambios
- `components/doctor/CreateScheduleModal.tsx` - Solo recibe callbacks
- `components/doctor/EditScheduleModal.tsx` - Solo recibe callbacks
- `components/doctor/DeactivateScheduleModal.tsx` - Solo recibe callbacks
- `components/doctor/ScheduleList.tsx` - Solo renderiza datos

## 📝 Notas Importantes

1. **Token JWT:** El backend debe tener configurado correctamente el middleware de autenticación para extraer el `userId` del token.

2. **Invalidación de Cache:** Ambos hooks invalidan las queries de `calendar` cuando se modifican horarios para mantener sincronización.

3. **Manejo de Errores:** Se mantiene el mismo sistema de manejo de errores con mensajes específicos según el código HTTP.

4. **TypeScript:** Los tipos `CreateScheduleRequest` ya no requieren `doctorId` cuando se usan con los nuevos hooks (se usa `Omit<CreateScheduleRequest, 'doctorId'>`).

## 🚀 Próximos Pasos

1. ✅ Migración completada
2. ⏳ Testing en desarrollo
3. ⏳ Testing en staging
4. ⏳ Deploy a producción
5. ⏳ Monitorear logs del backend
6. ⏳ Después de 1-2 semanas sin issues, eliminar `hooks/useSchedules.ts`

## 📞 Soporte

Si encuentras algún problema con la migración:
1. Verificar que el backend esté actualizado con los nuevos controladores
2. Verificar que el token JWT contenga el `userId` correcto
3. Revisar los logs del navegador para errores de API
4. Revisar los logs del backend para errores de autenticación

---

**Fecha de migración:** 2025-10-29  
**Versión:** 1.0.0
