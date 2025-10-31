# 📊 ClinicaPeru - Resumen de Funcionalidades por Rol

## 📋 Comparativa Rápida de Funcionalidades

| Funcionalidad | 🔧 Admin | 👨‍⚕️ Doctor | 👤 Paciente |
|---------------|----------|------------|------------|
| **Dashboard con estadísticas** | ✅ Completo | ✅ Personal | ✅ Personal |
| **Gestión de clínicas** | ✅ CRUD | ❌ | ❌ |
| **Gestión de doctores** | ✅ CRUD | ❌ | ❌ |
| **Gestión de especialidades** | ✅ CRUD | ❌ | ❌ |
| **Ver disponibilidad** | ✅ Todos | ✅ Propia | ✅ Todos |
| **Crear horarios** | ❌ | ✅ | ❌ |
| **Marcar días no disponibles** | ❌ | ✅ | ❌ |
| **Reservar citas** | ❌ | ✅ Para pacientes | ✅ Para sí mismo |
| **Cancelar citas** | ❌ | ✅ | ✅ (>24h) |
| **Reprogramar citas** | ❌ | ✅ | ✅ (>24h) |
| **Ver todas las citas** | ✅ Sistema | ✅ Propias | ✅ Propias |
| **Estadísticas** | ✅ Sistema | ✅ Personales | ❌ |
| **Buscar doctores** | ❌ | ❌ | ✅ |
| **Ver mis doctores** | ❌ | ❌ | ✅ |
| **Historial médico** | ❌ | ✅ Pacientes | ✅ Propio |
| **Actualizar perfil** | ✅ | ✅ | ✅ |
| **Cambiar contraseña** | ✅ | ✅ | ✅ |
| **Subir foto de perfil** | ✅ | ✅ | ✅ |

---

## 🔧 ADMINISTRADOR - Matriz de Funcionalidades

| Módulo | Página | Funcionalidades | Estado |
|--------|--------|-----------------|--------|
| **Dashboard** | `/admin/dashboard` | • Estadísticas generales<br>• Citas totales e ingresos<br>• Top doctores<br>• Citas recientes<br>• Acciones rápidas | ✅ |
| **Especialidades** | `/admin/specialties` | • Listar todas las especialidades<br>• Crear nueva especialidad<br>• Editar especialidad<br>• Activar/desactivar | ✅ |
|  | `/admin/specialties/new` | • Formulario de creación | ✅ |
|  | `/admin/specialties/[id]` | • Ver detalles<br>• Editar<br>• Ver doctores asignados | ✅ |
| **Clínicas** | `/admin/clinics` | • Listar todas las clínicas<br>• Filtrar por estado<br>• Búsqueda | ✅ |
|  | `/admin/clinics/new` | • Crear clínica<br>• Dirección con Ubigeo<br>• Contacto | ✅ |
|  | `/admin/clinics/[id]` | • Ver detalles<br>• Editar información<br>• Gestionar salas | ✅ |
|  | `/admin/clinics/[id]/rooms` | • Listar salas<br>• Crear sala<br>• Editar sala<br>• Asignar doctores | ✅ |
| **Doctores** | `/admin/doctors` | • Listar todos los doctores<br>• Ver ratings y estadísticas<br>• Filtrar por estado | ✅ |
|  | `/admin/doctors/new` | • Crear doctor<br>• Datos personales<br>• CMP y especialidad<br>• Asignar clínica | ✅ |
|  | `/admin/doctors/[id]` | • Ver perfil completo<br>• Estadísticas del doctor<br>• Editar información | ✅ |
|  | `/admin/doctors/[id]/schedule` | • Ver horarios<br>• Gestionar schedule<br>• Ver slots generados | ✅ |
| **Reportes** | `/admin/reports` | • Reportes avanzados | ⏳ Próximamente |
| **Configuración** | `/admin/settings` | • Configuraciones del sistema | ⏳ Próximamente |

---

## 👨‍⚕️ DOCTOR - Matriz de Funcionalidades

| Módulo | Página | Funcionalidades | Estado |
|--------|--------|-----------------|--------|
| **Dashboard** | `/doctor/dashboard` | • Agenda semanal visual<br>• Estadísticas rápidas<br>• Citas reservadas<br>• Slots disponibles<br>• Ocupación | ✅ |
| **Mi Agenda** | `/doctor/schedule` | • Calendario de citas<br>• Vista semanal/diaria<br>• Detalles de cada cita<br>• Confirmar citas<br>• Marcar como atendida | ✅ |
| **Gestión de Horarios** | `/doctor/availability` | • Lista de horarios<br>• Crear horario recurrente<br>  - Día de la semana<br>  - Hora inicio/fin<br>  - Duración de slots<br>  - Sala<br>• Editar horarios<br>• Desactivar horarios<br>• Validación de overlaps | ✅ |
| **Días No Disponibles** | `/doctor/unavailable-days` | • Marcar períodos de ausencia<br>• Vacaciones<br>• Bloquear fechas<br>• Ver ausencias programadas<br>• Eliminar bloqueos | ✅ |
| **Reservar para Paciente** | `/doctor/book-appointment` | • Buscar paciente (DNI/nombre)<br>• Ver slots propios<br>• Seleccionar horario<br>• Completar datos de cita<br>• Crear cita CONFIRMED<br>• Email automático | ✅ |
| **Mis Pacientes** | `/doctor/patients` | • Lista de pacientes<br>• Historial por paciente | ⏳ Próximamente |
| **Estadísticas** | `/doctor/statistics` | • Citas atendidas este mes<br>• Tasa de ocupación<br>• Ingresos estimados<br>• Gráfico últimos 6 meses<br>• Comparación de estados<br>• Pacientes únicos<br>• Rating promedio<br>• Próximas citas<br>• Filtros por rango<br>• Auto-refresh 5 min | ✅ |
| **Configuración** | `/doctor/settings` | • Actualizar perfil<br>• Subir foto (AWS S3)<br>• Cambiar contraseña<br>• Indicador de fortaleza<br>• Preferencias | ✅ |

---

## 👤 PACIENTE - Matriz de Funcionalidades

| Módulo | Página | Funcionalidades | Estado |
|--------|--------|-----------------|--------|
| **Dashboard** | `/patient/dashboard` | • Calendario personal<br>• Citas próximas<br>• Estadísticas de slots<br>• Tasa de ocupación | ✅ |
| **Buscar Doctores** | `/patient/search-doctors` | • Búsqueda avanzada<br>• Filtrar por especialidad<br>• Filtrar por clínica<br>• Filtrar por rating<br>• Filtrar por precio<br>• Cards de doctores<br>  - Foto y nombre<br>  - Especialidad y CMP<br>  - Rating y reseñas<br>  - Años de experiencia<br>  - Precio de consulta<br>• Botón "Ver Disponibilidad" | ✅ |
| **Ver Disponibilidad** | `/patient/availability` | • Calendario del doctor<br>• Slots disponibles (verde)<br>• Vista semanal<br>• Navegación entre semanas<br>• Modal de reserva<br>• Lista de próximas disponibilidades | ✅ |
| **Mis Citas** | `/patient/appointments` | • Lista completa de citas<br>• Estadísticas:<br>  - Total de citas<br>  - Próximas citas<br>  - Pendientes<br>  - Confirmadas<br>• Filtros:<br>  - Por estado (Todas/Pendientes/Confirmadas/Atendidas/Canceladas)<br>  - Por fecha (Todas/Próximas/Pasadas)<br>• Cards de citas con:<br>  - Doctor y especialidad<br>  - Fecha y hora<br>  - Clínica<br>  - Motivo<br>  - Estado (badge coloreado)<br>  - Advertencia 24h<br>• Acciones:<br>  - Ver detalle (modal)<br>  - Reprogramar (si >24h)<br>  - Cancelar (si >24h) | ✅ |
| **Reprogramar Cita** | Modal en `/patient/appointments` | • Ver cita actual<br>• Calendario con slots FREE<br>• Seleccionar nuevo slot<br>• Resumen del cambio<br>• Confirmar reprogramación<br>• Validación 24h<br>• Email confirmación | ✅ |
| **Cancelar Cita** | Modal en `/patient/appointments` | • Advertencia<br>• Resumen de cita<br>• Confirmación de cancelación<br>• Validación 24h<br>• Email confirmación | ✅ |
| **Mis Doctores** | `/patient/my-doctors` | • Lista de doctores que me atendieron<br>• Estadísticas personalizadas:<br>  - Total de consultas<br>  - Citas atendidas<br>  - Última cita (relativa)<br>• Badge de verificación<br>• Botón "Ver Disponibilidad"<br>• Estado vacío con CTA<br>• Card informativa | ✅ |
| **Historial Médico** | `/patient/medical-history` | • Diagnósticos<br>• Recetas<br>• Exámenes | ⏳ Próximamente |
| **Mis Pagos** | `/patient/payments` | • Facturas<br>• Historial de pagos<br>• Métodos de pago | ⏳ Próximamente |
| **Configuración** | `/patient/settings` | • Actualizar perfil<br>• Subir foto (AWS S3)<br>• Cambiar contraseña<br>• Indicador de fortaleza<br>• Preferencias | ✅ |

---

## 🔄 Estados del Sistema

### Estados de Cita (Appointment)

| Estado | Color | Descripción | Visible para |
|--------|-------|-------------|--------------|
| **PENDING** | 🟡 Amarillo | Esperando confirmación del doctor | Admin, Doctor, Paciente |
| **CONFIRMED** | 🔵 Azul | Cita confirmada y lista | Admin, Doctor, Paciente |
| **ATTENDED** | 🟢 Verde | Cita completada, paciente atendido | Admin, Doctor, Paciente |
| **CANCELLED** | 🔴 Rojo | Cita cancelada por paciente o doctor | Admin, Doctor, Paciente |
| **NO_SHOW** | ⚫ Gris | Paciente no asistió | Admin, Doctor |

### Estados de Slot

| Estado | Color | Descripción | Acción Paciente |
|--------|-------|-------------|-----------------|
| **FREE** | 🟢 Verde | Disponible para reservar | ✅ Puede reservar |
| **BOOKED** | 🔵 Azul | Reservado con cita | ❌ No disponible |
| **BLOCKED** | 🔴 Rojo | Bloqueado (día no disponible) | ❌ No disponible |
| **HELD** | ⏳ Amarillo | En proceso de reserva | ⏳ Esperando |

---

## 🎯 Validaciones Importantes

### Regla de 24 Horas

| Acción | Condición | Resultado |
|--------|-----------|-----------|
| **Cancelar Cita** | Diferencia > 24h | ✅ Permitido |
| **Cancelar Cita** | Diferencia < 24h | ❌ Bloqueado |
| **Reprogramar Cita** | Diferencia > 24h | ✅ Permitido |
| **Reprogramar Cita** | Diferencia < 24h | ❌ Bloqueado |
| **Ver Detalle** | Cualquier momento | ✅ Siempre permitido |

### Estados Modificables

| Estado Cita | Puede Cancelar | Puede Reprogramar |
|-------------|----------------|-------------------|
| **PENDING** | ✅ Sí (>24h) | ✅ Sí (>24h) |
| **CONFIRMED** | ✅ Sí (>24h) | ✅ Sí (>24h) |
| **ATTENDED** | ❌ No | ❌ No |
| **CANCELLED** | ❌ No | ❌ No |
| **NO_SHOW** | ❌ No | ❌ No |

---

## 📊 Métricas del Sistema

### Dashboard Administrador

| Métrica | Descripción | Actualización |
|---------|-------------|---------------|
| **Citas Totales** | Total de citas en el sistema | Tiempo real |
| **Citas Hoy** | Citas programadas para hoy | Tiempo real |
| **Ingresos Totales** | Suma de citas atendidas × precio | Tiempo real |
| **Doctores Activos** | Doctores con estado activo | Tiempo real |
| **Pendientes** | Citas en estado PENDING | Tiempo real |
| **Confirmadas** | Citas en estado CONFIRMED | Tiempo real |
| **Atendidas** | Citas en estado ATTENDED | Tiempo real |
| **Canceladas** | Citas CANCELLED + NO_SHOW | Tiempo real |
| **Clínicas Activas** | Clínicas operativas | Tiempo real |
| **Especialidades** | Especialidades disponibles | Tiempo real |
| **Pacientes** | Pacientes registrados | Tiempo real |
| **Rating Promedio** | Promedio de ratings de doctores | Tiempo real |

### Dashboard Doctor

| Métrica | Descripción | Actualización |
|---------|-------------|---------------|
| **Citas Este Mes** | Atendidas + Canceladas + No-shows | Cada 5 min |
| **Tasa de Ocupación** | (Booked / Total) × 100 | Cada 5 min |
| **Ingresos Estimados** | Atendidas × precio consulta | Cada 5 min |
| **Pacientes Únicos** | Total histórico | Cada 5 min |
| **Rating Promedio** | Calificación promedio | Cada 5 min |
| **Tasa No-Show** | (No-shows / Total) × 100 | Cada 5 min |

### Dashboard Paciente

| Métrica | Descripción | Actualización |
|---------|-------------|---------------|
| **Total Citas** | Todas las citas del paciente | Tiempo real |
| **Próximas Citas** | Futuras PENDING/CONFIRMED | Tiempo real |
| **Pendientes** | Estado PENDING | Tiempo real |
| **Confirmadas** | Estado CONFIRMED | Tiempo real |

---

## 🔐 Permisos por Rol

### Lectura (Ver)

| Recurso | Admin | Doctor | Paciente |
|---------|-------|--------|----------|
| **Todas las citas** | ✅ | ❌ | ❌ |
| **Sus citas** | ✅ | ✅ | ✅ |
| **Todos los doctores** | ✅ | ❌ | ✅ (búsqueda) |
| **Su perfil** | ✅ | ✅ | ✅ |
| **Otros perfiles** | ✅ | ❌ | ❌ |
| **Todas las clínicas** | ✅ | ❌ | ✅ (búsqueda) |
| **Todas las especialidades** | ✅ | ❌ | ✅ (búsqueda) |
| **Estadísticas generales** | ✅ | ❌ | ❌ |
| **Sus estadísticas** | ✅ | ✅ | ❌ |

### Escritura (Crear/Editar)

| Acción | Admin | Doctor | Paciente |
|--------|-------|--------|----------|
| **Crear doctor** | ✅ | ❌ | ❌ |
| **Crear clínica** | ✅ | ❌ | ❌ |
| **Crear especialidad** | ✅ | ❌ | ❌ |
| **Crear horarios** | ❌ | ✅ | ❌ |
| **Crear cita para paciente** | ❌ | ✅ | ❌ |
| **Crear cita para sí mismo** | ❌ | ❌ | ✅ |
| **Cancelar su cita** | ❌ | ✅ | ✅ |
| **Reprogramar su cita** | ❌ | ✅ | ✅ |
| **Editar su perfil** | ✅ | ✅ | ✅ |
| **Editar otros perfiles** | ✅ | ❌ | ❌ |

---

## 📧 Notificaciones por Email

| Evento | Admin | Doctor | Paciente |
|--------|-------|--------|----------|
| **Cita creada (PENDING)** | ❌ | ✅ | ✅ |
| **Cita confirmada** | ❌ | ❌ | ✅ |
| **Cita cancelada** | ❌ | ✅ | ✅ |
| **Cita reprogramada** | ❌ | ✅ | ✅ |
| **Doctor creado** | ❌ | ✅ | ❌ |
| **Recordatorio 24h** | ❌ | ✅ | ✅ |

---

## 🎨 Características de UI/UX

| Característica | Implementado |
|----------------|--------------|
| **Responsive Design** | ✅ Mobile, Tablet, Desktop |
| **Modo Oscuro** | ✅ Completo |
| **Animaciones** | ✅ Slide, Fade, etc. |
| **Loading States** | ✅ Skeletons, Spinners |
| **Error States** | ✅ Mensajes específicos |
| **Empty States** | ✅ Informativos con CTA |
| **Toast Notifications** | ✅ Sonner |
| **Modals** | ✅ Radix UI Dialog |
| **Forms Validation** | ✅ React Hook Form + Zod |
| **Accessibility** | ✅ ARIA labels, contraste |
| **Iconografía** | ✅ Lucide React (542+) |
| **Tipografía** | ✅ System fonts |

---

## 🛠️ Stack Tecnológico Detallado

### Frontend

| Categoría | Tecnología | Versión |
|-----------|------------|---------|
| **Framework** | Next.js | 15.5.2 |
| **React** | React | 19.1.0 |
| **Lenguaje** | TypeScript | 5.x |
| **Styling** | Tailwind CSS | 4.x |
| **UI Components** | shadcn/ui + Radix UI | Latest |
| **State Management** | Zustand | 5.0.8 |
| **Server State** | TanStack Query | 5.85.5 |
| **Forms** | React Hook Form | 7.62.0 |
| **Validation** | Zod | 4.1.5 |
| **HTTP Client** | Axios | 1.11.0 |
| **Calendar** | React Big Calendar | 1.19.4 |
| **Date Handling** | date-fns | 4.1.0 |
| **Charts** | Recharts | 3.3.0 |
| **Icons** | Lucide React | 0.542.0 |
| **Notifications** | Sonner | 2.0.7 |
| **Theme** | next-themes | 0.4.6 |

### Backend (Esperado)

| Categoría | Tecnología |
|-----------|------------|
| **Framework** | NestJS / Express |
| **Base de Datos** | PostgreSQL |
| **ORM** | Prisma / TypeORM |
| **Auth** | JWT + bcrypt |
| **Storage** | AWS S3 |
| **Cache** | Redis |
| **Email** | NodeMailer / SendGrid |
| **Queue** | Bull / BullMQ |

---

## 📈 Roadmap de Funcionalidades

### ✅ Implementado (v1.0)
- [x] Autenticación y autorización
- [x] Gestión de roles (Admin, Doctor, Paciente)
- [x] Dashboard por rol
- [x] Gestión de clínicas
- [x] Gestión de doctores
- [x] Gestión de especialidades
- [x] Gestión de horarios (doctor)
- [x] Días no disponibles (doctor)
- [x] Búsqueda de doctores (paciente)
- [x] Ver disponibilidad
- [x] Reservar citas
- [x] Cancelar citas
- [x] Reprogramar citas
- [x] Mis doctores (paciente)
- [x] Estadísticas (doctor)
- [x] Configuración de perfil
- [x] Subida de imágenes a S3
- [x] Emails automáticos
- [x] Modo oscuro
- [x] Responsive design

### ⏳ En Desarrollo (v1.1)
- [ ] Historial médico completo
- [ ] Sistema de pagos
- [ ] Recetas digitales
- [ ] Reportes avanzados (admin)
- [ ] Exportar PDF
- [ ] Notificaciones push
- [ ] Recordatorios SMS

### 🔮 Futuro (v2.0)
- [ ] Telemedicina (videoconsultas)
- [ ] App móvil (iOS/Android)
- [ ] Chat en vivo doctor-paciente
- [ ] Integración con laboratorios
- [ ] IA para sugerencias
- [ ] Sistema de inventario
- [ ] Facturación electrónica

---

## 💰 Comparación de Planes (Ejemplo)

| Característica | Básico | Profesional | Empresarial |
|----------------|--------|-------------|-------------|
| **Precio/mes** | $49 | $149 | $499 |
| **Usuarios** | Hasta 10 | Hasta 50 | Ilimitados |
| **Doctores** | Hasta 5 | Hasta 25 | Ilimitados |
| **Clínicas** | 1 | 3 | Ilimitadas |
| **Storage S3** | 5 GB | 50 GB | Ilimitado |
| **Soporte** | Email | Email + Chat | 24/7 + Teléfono |
| **Customización** | ❌ | ✅ Limitada | ✅ Completa |
| **Reportes** | Básicos | Avanzados | Personalizados |
| **Integraciones** | ❌ | ✅ Básicas | ✅ Completas |
| **SLA** | 99% | 99.5% | 99.9% |

---

**📊 Documento de Referencia Rápida - ClinicaPeru**

*Última actualización: 31 de Octubre, 2025*

