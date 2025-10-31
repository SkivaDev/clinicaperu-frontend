# 🏥 ClinicaPeru - Guía de Presentación al Cliente

## 📋 Tabla de Contenidos
1. [Visión General del Sistema](#visión-general-del-sistema)
2. [Roles y Permisos](#roles-y-permisos)
3. [Flujos de Uso por Rol](#flujos-de-uso-por-rol)
   - [Administrador](#-rol-administrador)
   - [Doctor](#-rol-doctor)
   - [Paciente](#-rol-paciente)
4. [Características Destacadas](#características-destacadas)
5. [Tecnologías Utilizadas](#tecnologías-utilizadas)

---

## 🎯 Visión General del Sistema

**ClinicaPeru** es un sistema de gestión médica moderno que permite la administración integral de clínicas, doctores, pacientes y citas médicas. El sistema está diseñado para mejorar la experiencia tanto de los profesionales de la salud como de los pacientes.

### Objetivos Principales:
- ✅ **Automatizar** la gestión de citas médicas
- ✅ **Optimizar** el tiempo de doctores y pacientes
- ✅ **Centralizar** la información médica
- ✅ **Mejorar** la comunicación entre todos los actores
- ✅ **Generar** estadísticas y reportes en tiempo real

---

## 👥 Roles y Permisos

El sistema cuenta con **3 roles principales**, cada uno con funcionalidades específicas:

| Rol | Descripción | Acceso |
|-----|-------------|--------|
| **Administrador** | Gestiona toda la plataforma, clínicas, doctores y especialidades | Completo |
| **Doctor** | Gestiona su agenda, horarios y atiende pacientes | Módulos médicos |
| **Paciente** | Busca doctores, agenda citas y gestiona su historial | Módulos paciente |

---

## 🔐 Flujos de Uso por Rol

---

## 🔧 ROL: ADMINISTRADOR

### Panel de Control Principal
El administrador tiene una vista completa del sistema desde su dashboard.

### 📊 **1. Dashboard Administrativo** (`/admin/dashboard`)

#### Métricas Principales:
- **Citas Totales**: Número total de citas en el sistema
  - Tendencia vs mes anterior
  - Citas del día en tiempo real
  
- **Ingresos Totales**: Cálculo automático basado en citas atendidas
  - Comparativa mensual
  - Proyecciones de ingresos

- **Doctores Activos**: Monitoreo del staff médico
  - Cantidad de doctores activos vs totales
  - Rating promedio del staff

#### Resumen del Sistema:
- 🏥 **Clínicas activas**: Cantidad de clínicas operativas
- 💉 **Especialidades disponibles**: Especialidades médicas registradas
- 👥 **Pacientes registrados**: Base de pacientes total
- ⭐ **Rating promedio**: Calificación general de los doctores

#### Visualización:
- **Top Doctores**: Lista de doctores mejor calificados
- **Citas Recientes**: Tabla con las últimas citas programadas
- **Estados de Citas**: Desglose por estado (Pendientes, Confirmadas, Atendidas, Canceladas)

#### Acciones Rápidas:
- ➕ Nueva Cita
- ➕ Nuevo Doctor
- ➕ Nueva Clínica
- ➕ Nueva Especialidad

---

### 🏥 **2. Gestión de Clínicas** (`/admin/clinics`)

#### Funcionalidades:
1. **Listar Clínicas**
   - Vista de todas las clínicas con información básica
   - Filtros por estado (activas/inactivas)
   - Búsqueda por nombre o ubicación

2. **Crear Clínica** (`/admin/clinics/new`)
   - Nombre de la clínica
   - Dirección completa (con Ubigeo: Departamento, Provincia, Distrito)
   - Teléfono y email de contacto
   - Estado (activa/inactiva)

3. **Editar Clínica** (`/admin/clinics/[id]`)
   - Actualizar información de la clínica
   - Gestionar salas/consultorios

4. **Gestión de Salas** (`/admin/clinics/[id]/rooms`)
   - Ver todas las salas de una clínica
   - Agregar nuevas salas
   - Editar/desactivar salas existentes
   - Asignar doctores a salas

#### Flujo de Uso:
```
1. Admin accede a "Clínicas" desde el menú
2. Ve lista de todas las clínicas
3. Puede:
   - Crear nueva clínica
   - Ver detalles de una clínica
   - Editar información
   - Gestionar salas/consultorios
   - Activar/desactivar clínicas
```

---

### 👨‍⚕️ **3. Gestión de Doctores** (`/admin/doctors`)

#### Funcionalidades:
1. **Listar Doctores**
   - Tabla completa con todos los doctores
   - Información: Nombre, CMP, Especialidad, Clínica
   - Rating y años de experiencia
   - Estado (activo/inactivo)

2. **Crear Doctor** (`/admin/doctors/new`)
   - Datos personales del usuario (DNI, nombre, email, etc.)
   - CMP (Colegio Médico del Perú)
   - Especialidad médica
   - Clínica asignada
   - Años de experiencia
   - Precio de consulta
   - Foto de perfil

3. **Ver Detalles del Doctor** (`/admin/doctors/[id]`)
   - Información completa del doctor
   - Estadísticas: pacientes atendidos, rating, citas
   - Horarios configurados
   - Historial de actividad

4. **Gestión de Horarios del Doctor** (`/admin/doctors/[id]/schedule`)
   - Ver todos los horarios configurados
   - Crear nuevos horarios
   - Editar/eliminar horarios
   - Ver slots generados

#### Flujo de Uso:
```
1. Admin accede a "Doctores"
2. Ve tabla con todos los doctores
3. Puede:
   - Registrar nuevo doctor
   - Ver perfil completo de cada doctor
   - Editar información del doctor
   - Gestionar horarios de atención
   - Activar/desactivar doctores
```

---

### 💉 **4. Gestión de Especialidades** (`/admin/specialties`)

#### Funcionalidades:
1. **Listar Especialidades**
   - Vista de todas las especialidades médicas
   - Cantidad de doctores por especialidad
   - Estado (activa/inactiva)

2. **Crear Especialidad** (`/admin/specialties/new`)
   - Nombre de la especialidad
   - Descripción
   - Icono o imagen representativa

3. **Editar Especialidad** (`/admin/specialties/[id]`)
   - Actualizar información
   - Ver doctores asignados
   - Activar/desactivar

#### Flujo de Uso:
```
1. Admin accede a "Especialidades"
2. Ve lista de especialidades médicas
3. Puede:
   - Crear nueva especialidad
   - Editar especialidad existente
   - Ver doctores de esa especialidad
   - Activar/desactivar especialidades
```

---

### 📋 **Menú Completo del Administrador:**

```
📊 Dashboard
   └─ Vista general del sistema con estadísticas

💉 Especialidades
   └─ Gestión de especialidades médicas

🏥 Clínicas
   └─ Gestión de clínicas y salas

👨‍⚕️ Doctores
   └─ Gestión completa de doctores

👥 Pacientes
   └─ Lista y gestión de pacientes

📊 Reportes
   └─ Reportes y estadísticas avanzadas

⚙️ Configuración
   └─ Configuraciones del sistema
```

---

## 👨‍⚕️ ROL: DOCTOR

### Panel de Control del Doctor
El doctor gestiona su agenda, pacientes y horarios de atención.

---

### 🏠 **1. Dashboard del Doctor** (`/doctor/dashboard`)

#### Vista Semanal:
- **Calendario de la Semana**: Visualización de todos los horarios y citas
  - Slots disponibles (verde)
  - Slots reservados (azul)
  - Slots bloqueados (rojo)
  - Slots no disponibles (gris)

#### Estadísticas Rápidas:
- 📅 **Citas Reservadas**: Cantidad de citas confirmadas
- ⏰ **Slots Disponibles**: Horarios libres para reservar
- 📊 **Ocupación**: Porcentaje de ocupación de la agenda
- 🚫 **Bloqueados**: Slots marcados como no disponibles

#### Funcionalidades:
- Click en una cita para ver detalles completos
- Vista clara del estado de cada slot
- Actualización en tiempo real

---

### 📅 **2. Mi Agenda** (`/doctor/schedule`)

#### Visualización:
- **Vista Semanal**: Calendario detallado con todas las citas
- **Vista Diaria**: Enfoque en un día específico
- **Vista Mensual**: Panorama general del mes

#### Información de Citas:
- Nombre del paciente
- Hora de inicio y fin
- Motivo de consulta
- Estado de la cita
- Notas adicionales

#### Acciones:
- Confirmar cita pendiente
- Marcar como atendida
- Ver historial del paciente
- Agregar notas a la cita

---

### ⏰ **3. Gestión de Horarios** (`/doctor/availability`)

#### Crear Horarios Recurrentes:
El doctor puede definir sus horarios de atención de forma flexible.

**Parámetros:**
- **Día de la semana**: Lunes a Domingo
- **Hora de inicio**: Ejemplo: 08:00 AM
- **Hora de fin**: Ejemplo: 01:00 PM
- **Duración de slots**: 15, 20, 30, 45 o 60 minutos
- **Sala/consultorio**: Seleccionar sala de atención
- **Activo**: Activar o desactivar horario

**Ejemplo:**
```
Lunes: 08:00 - 13:00 (slots de 30 min) → Genera 10 slots
Martes: 14:00 - 18:00 (slots de 20 min) → Genera 12 slots
```

#### Lista de Horarios:
- Visualización agrupada por día de la semana
- Edición de horarios (solo si no tienen slots generados)
- Desactivación de horarios
- Indicador de slots generados

#### Validaciones:
- ✅ No permite solapamiento de horarios
- ✅ Valida hora inicio < hora fin
- ✅ No permite editar si ya hay citas reservadas

---

### 🚫 **4. Días No Disponibles** (`/doctor/unavailable-days`)

#### Marcar Períodos de Ausencia:
El doctor puede bloquear fechas específicas cuando no estará disponible.

**Casos de Uso:**
- Vacaciones
- Conferencias médicas
- Ausencias personales
- Días festivos

**Parámetros:**
- **Fecha inicio**: Ejemplo: 15/12/2024
- **Fecha fin**: Ejemplo: 20/12/2024
- **Motivo**: Vacaciones anuales
- **Tipo**: Todo el día / Horario específico

#### Listado:
- Ver todos los períodos de ausencia
- Editar fechas
- Eliminar bloqueos (si no hay citas confirmadas)
- Filtrar por fechas futuras/pasadas

---

### 👥 **5. Reservar para Paciente** (`/doctor/book-appointment`)

#### Wizard de 3 Pasos:

**Paso 1: Buscar Paciente**
- Búsqueda por DNI, nombre o email
- Resultados en tiempo real
- Ver información básica del paciente
- Seleccionar paciente

**Paso 2: Seleccionar Horario**
- Calendario con los horarios propios del doctor
- Solo muestra slots disponibles (FREE)
- Selección de fecha y hora
- Confirmación visual

**Paso 3: Detalles de la Cita**
- Motivo de consulta (obligatorio)
- Notas adicionales (opcional)
- Revisión de información
- Confirmar reserva

#### Características:
- La cita se crea directamente en estado **CONFIRMED**
- Email automático al paciente con los detalles
- Actualización instantánea de la agenda

---

### 📊 **6. Estadísticas** (`/doctor/statistics`)

#### Dashboard de Métricas:

**Métricas Este Mes:**
- 📅 **Citas Atendidas**: Total de citas completadas
- 📊 **Tasa de Ocupación**: Porcentaje con barra visual (Verde ≥80%, Amarillo 50-79%, Rojo <50%)
- 💰 **Ingresos Estimados**: Citas atendidas × precio consulta
- ⚠️ **Canceladas y No-shows**: Desglose de citas perdidas

**Gráficos Interactivos:**
- 📈 **Gráfico de Líneas**: Citas atendidas últimos 6 meses
- 📊 **Gráfico de Barras**: Comparación de estados (Atendidas vs Canceladas vs No-shows)

**Métricas Generales:**
- 👥 **Pacientes Únicos**: Total histórico de pacientes atendidos
- ⭐ **Rating Promedio**: Calificación con estrellas visuales
- 📉 **Tasa de No-Show**: Porcentaje de pacientes que no asistieron

**Próximas Citas:**
- Lista de las próximas citas en los siguientes 7 días
- Nombre del paciente, fecha, hora y motivo

**Filtros:**
- Este Mes
- Últimos 3 Meses
- Últimos 6 Meses

**Características:**
- ♻️ Auto-refresh cada 5 minutos
- 📥 Botón "Exportar PDF" (próximamente)

---

### ⚙️ **7. Configuración de Perfil** (`/doctor/settings`)

#### Tabs Disponibles:

**Tab 1: Perfil**
- Foto de perfil (subida a AWS S3)
- Nombre y apellido
- Email de contacto
- Teléfono
- Información de solo lectura: DNI, CMP, Especialidad, Clínica

**Tab 2: Seguridad**
- Cambiar contraseña
- Indicador de fortaleza de contraseña
- Logout automático después del cambio

**Tab 3: Preferencias** (Próximamente)
- Notificaciones
- Tema (claro/oscuro)
- Idioma

---

### 📋 **Menú Completo del Doctor:**

```
🏠 Dashboard
   └─ Vista semanal de la agenda con estadísticas

📅 Mi Agenda
   └─ Calendario completo de citas

⏰ Gestión de Horarios
   └─ Crear y gestionar horarios recurrentes

🚫 Días No Disponibles
   └─ Marcar períodos de ausencia

👥 Reservar para Paciente
   └─ Wizard para agendar citas a pacientes

👨‍👩‍👧‍👦 Mis Pacientes
   └─ Lista de pacientes atendidos

📊 Estadísticas
   └─ Dashboard con métricas y gráficos

⚙️ Configuración
   └─ Perfil, seguridad y preferencias
```

---

## 👤 ROL: PACIENTE

### Panel del Paciente
El paciente puede buscar doctores, agendar citas y gestionar su historial médico.

---

### 🏠 **1. Dashboard del Paciente** (`/patient/dashboard`)

#### Vista General:
- **Calendario Personal**: Vista de todas las citas programadas
  - Citas confirmadas
  - Citas pendientes de confirmación
  - Próximas citas destacadas

#### Estadísticas:
- 📊 **Slots Disponibles**: Horarios disponibles para reservar
- 📅 **Slots Reservados**: Citas ya agendadas
- 📈 **Tasa de Ocupación**: Porcentaje de utilización
- 🔢 **Total de Slots**: Cantidad total de horarios

#### Funcionalidades:
- Click en slot verde para reservar cita
- Ver detalles de citas existentes
- Calendario interactivo semanal

---

### 🔍 **2. Buscar Doctores** (`/patient/search-doctors`)

#### Sistema de Búsqueda:

**Hero Section:**
- Banner con mensaje de bienvenida
- Buscador principal
- Especialidades destacadas

**Filtros Avanzados:**
- 🔍 **Por nombre**: Buscar doctor específico
- 💉 **Por especialidad**: Cardiología, Pediatría, etc.
- 🏥 **Por clínica**: Filtrar por ubicación
- ⭐ **Por rating**: Ordenar por calificación
- 💰 **Por precio**: Rango de precios

**Resultados:**
- Cards de doctores con:
  - Foto de perfil
  - Nombre completo y CMP
  - Especialidad
  - Clínica y dirección
  - Rating con estrellas
  - Años de experiencia
  - Precio de consulta
  - Botón "Ver Disponibilidad"

---

### 📅 **3. Ver Disponibilidad** (`/patient/availability`)

#### Visualización de Horarios:

**Selección de Doctor:**
- Si viene desde "Buscar Doctores", ya tiene el doctor seleccionado
- Si accede directo, puede seleccionar un doctor

**Calendario de Disponibilidad:**
- Vista semanal con todos los horarios del doctor
- Slots disponibles en **verde**
- Slots ocupados en **gris**
- Navegación entre semanas

**Proceso de Reserva:**
1. Paciente selecciona un slot verde (disponible)
2. Se abre modal de reserva
3. Completa información:
   - Motivo de consulta
   - Notas adicionales (opcional)
4. Confirma la reserva
5. Cita se crea en estado **PENDING**
6. Recibe email de confirmación

#### Lista de Próximas Disponibilidades:
- Muestra los próximos horarios disponibles
- Ordenados por fecha más cercana
- Acceso rápido para reservar

---

### 📝 **4. Mis Citas** (`/patient/appointments`)

#### Vista Completa de Citas:

**Estadísticas:**
- 📊 **Total de Citas**: Todas las citas del paciente
- ⏰ **Próximas Citas**: Futuras pendientes o confirmadas
- ⚠️ **Pendientes**: Esperando confirmación
- ✅ **Confirmadas**: Citas confirmadas por el doctor

**Filtros:**
- **Por Estado:**
  - Todas
  - Pendientes
  - Confirmadas
  - Atendidas
  - Canceladas

- **Por Fecha:**
  - Todas
  - Próximas (futuras)
  - Pasadas

**Cards de Citas:**
Cada cita muestra:
- 👨‍⚕️ **Doctor**: Foto, nombre y especialidad
- 📅 **Fecha y Hora**: Formato español localizado
- 🏥 **Clínica**: Nombre y dirección
- 📝 **Motivo**: Razón de la consulta
- 🏷️ **Estado**: Badge con color según estado
- ⚠️ **Advertencia**: Si no se puede modificar (<24h)

**Acciones Disponibles:**
- 👁️ **Ver Detalle**: Información completa (siempre disponible)
- 🔄 **Reprogramar**: Cambiar fecha/hora (si >24h y estado PENDING/CONFIRMED)
- ❌ **Cancelar**: Cancelar la cita (si >24h y estado PENDING/CONFIRMED)

---

### 🔄 **5. Reprogramar Cita**

#### Proceso:

**Paso 1: Confirmar Reprogramación**
- Se abre modal con información de la cita actual
- Advertencia sobre el cambio
- Botón para continuar

**Paso 2: Seleccionar Nuevo Horario**
- Se muestra calendario con horarios disponibles del mismo doctor
- Solo slots en estado FREE
- Paciente selecciona nuevo slot (verde)
- Aparece resumen del nuevo horario

**Paso 3: Confirmar Cambio**
- Revisar información del nuevo horario
- Confirmar reprogramación
- Loading state durante el proceso

**Resultado:**
- ✅ Cita reprogramada exitosamente
- 📧 Email de confirmación con nueva fecha/hora
- 🔄 Actualización automática de la lista de citas

**Validaciones:**
- ⏰ Solo se puede reprogramar con más de 24 horas de anticipación
- ✅ Solo citas en estado PENDING o CONFIRMED
- 🚫 No se puede reprogramar citas pasadas

---

### ❌ **6. Cancelar Cita**

#### Proceso:

**Paso 1: Modal de Confirmación**
- ⚠️ Advertencia: "Esta acción no se puede deshacer"
- Resumen de la cita a cancelar:
  - Doctor
  - Fecha y hora
  - Clínica
- Nota informativa: "Recibirás un email de confirmación"

**Paso 2: Confirmar Cancelación**
- Botones:
  - "No, mantener cita" (outline)
  - "Sí, cancelar cita" (destructive/rojo)
- Loading state durante el proceso

**Resultado:**
- ✅ Cita cancelada exitosamente
- 📧 Email de confirmación de cancelación
- 🗑️ Cita cambia a estado CANCELLED
- 🔄 Slot queda disponible nuevamente

**Validaciones:**
- ⏰ Solo se puede cancelar con más de 24 horas de anticipación
- ✅ Solo citas en estado PENDING o CONFIRMED
- 🚫 No se puede cancelar citas pasadas

---

### 👨‍⚕️ **7. Mis Doctores** (`/patient/my-doctors`)

#### Historial de Doctores:

**Propósito:**
- Ver lista de doctores que han atendido al paciente
- Facilitar continuidad en la atención médica
- Acceso rápido para nueva cita con mismo doctor

**Información Mostrada:**
- 👨‍⚕️ **Doctor**:
  - Foto de perfil
  - Nombre completo
  - Especialidad
  - CMP
  - Badge de verificación ✅

- 📊 **Estadísticas Personalizadas**:
  - Total de consultas realizadas
  - Citas atendidas
  - Última cita (formato relativo: "hace 2 meses")

- 🏥 **Clínica**:
  - Nombre
  - Dirección

- ⭐ **Rating**: Calificación con estrellas visuales
- 💼 **Experiencia**: Años de experiencia
- 💰 **Precio**: Costo de consulta

**Acciones:**
- 📅 **Ver Disponibilidad**: Redirige al calendario del doctor
- 🔄 **Nueva Cita**: Proceso rápido de reserva

**Estados:**
- 📭 **Estado Vacío**: 
  - Mensaje: "Aún no tienes historial médico"
  - Sugerencia: "No has tenido citas confirmadas o atendidas"
  - Botón CTA: "Buscar Doctores"

**Card Informativa:**
- Mensaje sobre continuidad de atención
- Beneficios de mantener un mismo doctor

---

### ⚙️ **8. Configuración de Perfil** (`/patient/settings`)

#### Tabs Disponibles:

**Tab 1: Perfil**
- 📸 **Foto de Perfil**: 
  - Subida directa a AWS S3
  - Vista previa antes de subir
  - Validación de formato (JPEG, PNG, WEBP)
  - Tamaño máximo: 5MB

- ✏️ **Información Editable**:
  - Nombre
  - Apellido
  - Email
  - Teléfono

- 🔒 **Información de Solo Lectura**:
  - DNI
  - Fecha de nacimiento
  - Género

**Tab 2: Seguridad**
- 🔐 **Cambiar Contraseña**:
  - Contraseña actual
  - Nueva contraseña
  - Confirmar nueva contraseña
  - Indicador de fortaleza en tiempo real:
    - 🔴 Débil: < 8 caracteres
    - 🟡 Media: 8+ caracteres, falta mayúscula/número
    - 🟢 Fuerte: 8+ caracteres, mayúscula, minúscula, número

- ⚠️ **Advertencia**: "Serás desconectado después de cambiar la contraseña"
- 🚪 **Logout Automático**: Después de 2 segundos del cambio

**Tab 3: Preferencias** (Próximamente)
- 🔔 Notificaciones por email
- 🌓 Tema claro/oscuro
- 🌍 Idioma (ES/EN)
- 📅 Recordatorios de citas

**Validaciones:**
- ✅ Email formato válido
- ✅ Teléfono 9 dígitos
- ✅ Nombre y apellido solo letras
- ✅ Nueva contraseña diferente a la actual
- ✅ Contraseñas deben coincidir

---

### 📋 **Menú Completo del Paciente:**

```
🏠 Dashboard
   └─ Calendario personal con próximas citas

🔍 Buscar Doctores
   └─ Sistema de búsqueda con filtros avanzados

📅 Disponibilidad
   └─ Ver horarios disponibles y reservar citas

📝 Mis Citas
   └─ Gestión completa de citas (ver, cancelar, reprogramar)

📋 Historial Médico
   └─ Historial de consultas y diagnósticos (próximamente)

💳 Mis Pagos
   └─ Historial de pagos y facturas (próximamente)

👨‍⚕️ Mis Doctores
   └─ Doctores que me han atendido con estadísticas

⚙️ Configuración
   └─ Perfil, seguridad y preferencias
```

---

## ✨ Características Destacadas

### 🎨 Diseño y Experiencia de Usuario
- ✅ **Responsive Design**: Funciona perfectamente en móvil, tablet y desktop
- ✅ **Modo Oscuro**: Soporte completo para tema claro y oscuro
- ✅ **Animaciones Suaves**: Transiciones y efectos visuales profesionales
- ✅ **UI Moderna**: Diseño limpio y minimalista basado en shadcn/ui
- ✅ **Accesibilidad**: Componentes accesibles con soporte para lectores de pantalla

### 🔐 Seguridad
- ✅ **Autenticación JWT**: Tokens seguros con expiración automática
- ✅ **Cookies Seguras**: HttpOnly y SameSite=Strict
- ✅ **Middleware de Protección**: Rutas protegidas por rol
- ✅ **Validación Client-Side**: Con Zod para formularios
- ✅ **Validación Server-Side**: Doble capa de validación
- ✅ **Rate Limiting**: Protección contra abuso de APIs

### ⚡ Performance
- ✅ **React Query**: Cache inteligente y actualización optimista
- ✅ **Code Splitting**: Carga bajo demanda
- ✅ **Lazy Loading**: Imágenes y componentes
- ✅ **Server Components**: Renderizado optimizado
- ✅ **Turbopack**: Compilación ultra-rápida

### 📱 Funcionalidades Técnicas
- ✅ **Auto-refresh**: Actualización automática de datos
- ✅ **Optimistic Updates**: UI actualizada antes de confirmación del servidor
- ✅ **Loading States**: Feedback visual en todas las acciones
- ✅ **Error Handling**: Mensajes específicos por tipo de error
- ✅ **Toast Notifications**: Notificaciones no intrusivas
- ✅ **Form Validation**: Validación en tiempo real

### 📧 Notificaciones
- ✅ **Email Automático**: Confirmación de citas
- ✅ **Email de Cancelación**: Notificación al cancelar
- ✅ **Email de Reprogramación**: Confirmación de cambio de fecha
- ✅ **Recordatorios**: Sistema de recordatorios (próximamente)

### ☁️ Infraestructura
- ✅ **AWS S3**: Almacenamiento de imágenes de perfil
- ✅ **URLs Prefirmadas**: Subida directa sin sobrecargar backend
- ✅ **CDN**: Entrega rápida de assets estáticos

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Framework**: Next.js 15.5.2 (App Router)
- **React**: 19.1.0
- **TypeScript**: 5.x (Tipado estricto)
- **Styling**: Tailwind CSS 4.x
- **UI Components**: Radix UI + shadcn/ui
- **Icons**: Lucide React (542+ iconos)

### Gestión de Estado
- **State Management**: Zustand 5.0.8 (ligero y rápido)
- **Server State**: TanStack Query 5.85.5 (React Query)
- **Forms**: React Hook Form + Zod

### Calendario
- **Librería**: React Big Calendar
- **Manejo de Fechas**: date-fns

### Gráficos
- **Librería**: Recharts 3.3.0 (Line charts, Bar charts)

### HTTP Client
- **Cliente**: Axios 1.11.0
- **Autenticación**: JWT en cookies

### Notificaciones
- **Toast**: Sonner 2.0.7

### Temas
- **Theme Provider**: next-themes 0.4.6

---

## 📊 Flujos de Datos Principales

### 1. Flujo de Autenticación
```
1. Usuario ingresa credenciales (email + password)
2. API valida y retorna JWT + datos del usuario
3. Zustand almacena estado de autenticación
4. Cookie se establece para persistencia (httpOnly)
5. Middleware verifica token en cada request
6. Redirección automática según rol:
   - ADMIN → /admin/dashboard
   - DOCTOR → /doctor/dashboard
   - PATIENT → /patient/dashboard
```

### 2. Flujo de Reserva de Cita (Paciente)
```
1. Paciente busca doctor por especialidad
2. Ve disponibilidad del doctor en calendario
3. Selecciona slot verde (FREE)
4. Completa modal con motivo de consulta
5. Confirma reserva
6. POST /appointments (crea cita en estado PENDING)
7. Slot cambia a BOOKED
8. Email automático al paciente y doctor
9. Actualización de cache (React Query)
10. Redirección a "Mis Citas"
```

### 3. Flujo de Gestión de Horarios (Doctor)
```
1. Doctor accede a "Gestión de Horarios"
2. Crea horario recurrente:
   - Día: Lunes
   - Hora: 08:00 - 13:00
   - Duración: 30 min
   - Sala: Consultorio 1
3. POST /schedules
4. Backend genera 10 slots de 30 min cada uno
5. Slots aparecen en calendario como FREE
6. Pacientes pueden reservar estos slots
7. Doctor ve actualización en tiempo real
```

### 4. Flujo de Cancelación de Cita
```
1. Paciente accede a "Mis Citas"
2. Identifica cita a cancelar (>24h, PENDING/CONFIRMED)
3. Click en botón "Cancelar"
4. Modal de confirmación con advertencia
5. Confirma cancelación
6. DELETE /appointments/:id
7. Cita cambia a estado CANCELLED
8. Slot vuelve a FREE
9. Email de confirmación a paciente y doctor
10. Invalidación de cache
11. Actualización de UI
```

---

## 🎯 Casos de Uso Principales

### Caso 1: Primer Uso - Paciente Nuevo
```
1. Paciente se registra en el sistema
2. Completa su perfil (DNI, fecha nacimiento, etc.)
3. Busca doctor por especialidad (ej: Cardiología)
4. Revisa perfil del doctor (rating, experiencia, precio)
5. Ve disponibilidad del doctor
6. Reserva primera cita
7. Recibe email de confirmación
8. Espera confirmación del doctor
```

### Caso 2: Doctor Gestiona su Agenda
```
1. Doctor inicia sesión
2. Ve dashboard con citas de la semana
3. Configura nuevos horarios para el siguiente mes
4. Marca días no disponibles (vacaciones)
5. Revisa citas pendientes y confirma
6. Reserva cita para paciente que llamó por teléfono
7. Revisa estadísticas del mes
8. Exporta reporte (próximamente)
```

### Caso 3: Administrador Configura Nueva Clínica
```
1. Admin inicia sesión
2. Accede a "Clínicas"
3. Crea nueva clínica:
   - Nombre: Clínica San Pablo
   - Dirección: Av. Javier Prado 123
   - Ubigeo: Lima / Lima / San Isidro
4. Agrega salas/consultorios
5. Registra doctores y asigna a la clínica
6. Configura especialidades disponibles
7. Clínica queda operativa
```

---

## 📈 Beneficios del Sistema

### Para la Clínica:
- ✅ **Automatización**: Reduce trabajo manual administrativo
- ✅ **Centralización**: Toda la información en un solo lugar
- ✅ **Reportes**: Estadísticas en tiempo real para toma de decisiones
- ✅ **Escalabilidad**: Puede crecer con múltiples clínicas y doctores

### Para los Doctores:
- ✅ **Control Total**: Gestión autónoma de horarios
- ✅ **Flexibilidad**: Marcar días no disponibles fácilmente
- ✅ **Visibilidad**: Ver ocupación y estadísticas
- ✅ **Eficiencia**: Menos tiempo coordinando citas

### Para los Pacientes:
- ✅ **Conveniencia**: Agendar citas 24/7 desde cualquier lugar
- ✅ **Transparencia**: Ver disponibilidad real en tiempo real
- ✅ **Control**: Cancelar o reprogramar citas fácilmente
- ✅ **Continuidad**: Historial con sus doctores de confianza

---

## 🚀 Próximas Funcionalidades

### En Roadmap:
- [ ] **Historial Médico Completo**: Diagnósticos, recetas, exámenes
- [ ] **Telemedicina**: Videoconsultas integradas
- [ ] **Sistema de Pagos**: Integración con pasarelas de pago
- [ ] **Exportar PDF**: Estadísticas, recetas, facturas
- [ ] **Notificaciones Push**: Recordatorios de citas
- [ ] **Chat en Vivo**: Comunicación doctor-paciente
- [ ] **App Móvil**: iOS y Android nativo
- [ ] **Recordatorios SMS**: Notificaciones por mensaje de texto
- [ ] **Recetas Digitales**: Generación y envío de recetas
- [ ] **Integración con Laboratorios**: Resultados de exámenes

---

## 📞 Información de Contacto

**Desarrollado para**: ClinicaPeru  
**Tecnología**: Next.js 15 + React 19 + TypeScript  
**Puerto de Desarrollo**: 4321  
**Estado**: ✅ Funcional y listo para demo

---

## 📝 Notas Finales para la Presentación

### Puntos Clave a Destacar:

1. **Sistema Completo**: Cubre todo el ciclo de gestión médica
2. **3 Roles**: Administrador, Doctor y Paciente con funcionalidades específicas
3. **UI Moderna**: Diseño profesional y responsive
4. **Automatización**: Reduce trabajo manual significativamente
5. **Escalable**: Puede crecer a múltiples clínicas y miles de usuarios
6. **Seguro**: Implementa las mejores prácticas de seguridad
7. **Performante**: Rápido y eficiente
8. **Mantenible**: Código limpio y bien documentado

### Flujo Demo Sugerido:

**1. Mostrar Dashboard Admin** (2 min)
- Estadísticas generales
- Gestión de clínicas, doctores, especialidades

**2. Mostrar Perfil Doctor** (3 min)
- Dashboard con agenda semanal
- Gestión de horarios
- Reservar cita para paciente
- Ver estadísticas

**3. Mostrar Perfil Paciente** (3 min)
- Buscar doctores
- Ver disponibilidad
- Reservar cita
- Ver "Mis Citas"
- Cancelar o reprogramar

**4. Características Técnicas** (2 min)
- Responsive design (mostrar en móvil)
- Modo oscuro
- Notificaciones
- Validaciones

---

**🎉 ¡Sistema listo para presentación al cliente!**

