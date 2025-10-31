# 🏥 ClinicaPeru - Diagramas Visuales

## 📊 Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                     CLINICAPERU SYSTEM                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
         ┌────────────────────────────────────────┐
         │         FRONTEND (Next.js 15)          │
         │    React 19 + TypeScript + Tailwind    │
         └────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │    Autenticación   │
                    │    JWT en Cookies  │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
         ┌────▼────┐    ┌────▼────┐    ┌────▼────┐
         │  ADMIN  │    │ DOCTOR  │    │ PATIENT │
         │  Panel  │    │  Panel  │    │  Panel  │
         └─────────┘    └─────────┘    └─────────┘
              │               │               │
              └───────────────┼───────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   BACKEND API     │
                    │   (NestJS/Node)   │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
         ┌────▼────┐    ┌────▼────┐    ┌────▼────┐
         │PostgreSQL│    │  AWS S3 │    │  Redis  │
         │  (Data) │    │(Images) │    │ (Cache) │
         └─────────┘    └─────────┘    └─────────┘
```

---

## 🔄 Flujo de Reserva de Cita

```
┌─────────────┐
│  PACIENTE   │
│  Inicia     │
│  Sesión     │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  1. BUSCAR      │
│     DOCTOR      │
│                 │
│  • Especialidad │
│  • Clínica      │
│  • Rating       │
│  • Precio       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  2. VER         │
│     DISPONIB.   │
│                 │
│  Calendario     │
│  con slots      │
│  disponibles    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  3. SELECCIONAR │
│     SLOT        │
│                 │
│  Click en       │
│  slot verde     │
│  (FREE)         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  4. COMPLETAR   │
│     DATOS       │
│                 │
│  • Motivo       │
│  • Notas        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  5. CONFIRMAR   │
│                 │
│  POST           │
│  /appointments  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  6. RESULTADO   │
│                 │
│  ✅ Cita creada │
│  📧 Email envío │
│  🔄 UI update   │
└─────────────────┘
```

---

## 👨‍⚕️ Flujo de Gestión de Horarios (Doctor)

```
┌─────────────┐
│   DOCTOR    │
│   Inicia    │
│   Sesión    │
└──────┬──────┘
       │
       ▼
┌───────────────────┐
│  1. ACCEDER       │
│     GESTIÓN       │
│     HORARIOS      │
│                   │
│  /doctor/         │
│  availability     │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  2. CREAR HORARIO │
│                   │
│  Configurar:      │
│  • Día: Lunes     │
│  • Hora: 08:00-13 │
│  • Slots: 30 min  │
│  • Sala: Cons. 1  │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  3. VALIDAR       │
│                   │
│  ✅ No overlaps   │
│  ✅ Hora válida   │
│  ✅ Sala libre    │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  4. GUARDAR       │
│                   │
│  POST /schedules  │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  5. BACKEND       │
│     GENERA SLOTS  │
│                   │
│  10 slots de      │
│  30 min cada uno  │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│  6. RESULTADO     │
│                   │
│  ✅ Slots FREE    │
│  📅 En calendario │
│  🟢 Reservables   │
└───────────────────┘
```

---

## 🔒 Flujo de Autenticación

```
┌─────────────┐
│   USUARIO   │
│   Accede    │
│   /login    │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  INGRESA        │
│  CREDENCIALES   │
│                 │
│  • Email        │
│  • Password     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POST           │
│  /auth/login    │
│                 │
│  Body:          │
│  { email, pwd } │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  BACKEND        │
│  VALIDA         │
│                 │
│  ✅ User existe │
│  ✅ Pwd correcto│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  GENERA JWT     │
│                 │
│  Token con:     │
│  • userId       │
│  • role         │
│  • exp: 7d      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  RETORNA        │
│                 │
│  { user, token }│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  FRONTEND       │
│  GUARDA         │
│                 │
│  • Zustand      │
│  • Cookie       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  REDIRECCIÓN    │
│  SEGÚN ROL      │
│                 │
│  ADMIN → /admin │
│  DOCTOR→/doctor │
│  PATIENT→/pat.. │
└─────────────────┘
```

---

## 📅 Estados de Slot

```
┌──────────────────────────────────────────────────┐
│              CICLO DE VIDA DE UN SLOT             │
└──────────────────────────────────────────────────┘

    ┌─────────┐
    │  INICIO │
    └────┬────┘
         │
         ▼
    ┌─────────┐
    │   FREE  │  🟢 Disponible para reservar
    │         │     • Paciente puede reservar
    │         │     • Visible en calendario
    └────┬────┘
         │
         ├─────────────┐
         │             │
         ▼             ▼
    ┌────────┐    ┌────────┐
    │  HELD  │    │BLOCKED │  🔴 Bloqueado
    │        │    │        │     • Día no disponible
    │  ⏳   │    │   🚫   │     • Doctor ausente
    └────┬───┘    └────────┘
         │
         ▼
    ┌─────────┐
    │ BOOKED  │  🔵 Reservado con cita
    │         │     • Tiene appointment
    │         │     • No disponible
    └────┬────┘
         │
         ├──────────────┬──────────────┐
         │              │              │
         ▼              ▼              ▼
    ┌────────┐    ┌────────┐    ┌────────┐
    │ATTENDED│    │CANCEL  │    │NO_SHOW │
    │   ✅   │    │   ❌   │    │   ⚠️   │
    └────────┘    └────┬───┘    └────────┘
                       │
                       ▼
                  ┌────────┐
                  │  FREE  │  🟢 Vuelve disponible
                  │        │     • Puede reservarse
                  └────────┘
```

---

## 👥 Jerarquía de Permisos

```
┌────────────────────────────────────────────────────┐
│                   CLINICAPERU                       │
└────────────────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
   ┌────▼────┐    ┌───▼────┐    ┌───▼─────┐
   │  ADMIN  │    │ DOCTOR │    │ PATIENT │
   │   👑    │    │  👨‍⚕️   │    │   👤    │
   └────┬────┘    └───┬────┘    └───┬─────┘
        │             │              │
        │             │              │
   ✅ TODO       ✅ Su agenda    ✅ Sus citas
   ✅ CRUD Drs   ✅ Sus stats    ✅ Buscar Drs
   ✅ Clínicas   ✅ Pacientes    ✅ Su perfil
   ✅ Especs     ✅ Su perfil    ❌ Ver otros
   ✅ Stats      ❌ Otros Drs    ❌ Admin panel
   ✅ Config     ❌ Admin panel  ❌ Stats global
```

---

## 🎨 Sistema de Colores por Estado

```
┌──────────────────────────────────────────┐
│        ESTADOS DE CITA (Appointment)      │
└──────────────────────────────────────────┘

🟡 PENDING       ┌─────────────────────────┐
   (Warning)     │ Esperando confirmación  │
   Amarillo      │ Doctor debe confirmar   │
                 └─────────────────────────┘

🔵 CONFIRMED     ┌─────────────────────────┐
   (Info)        │ Cita confirmada         │
   Azul          │ Lista para atender      │
                 └─────────────────────────┘

🟢 ATTENDED      ┌─────────────────────────┐
   (Success)     │ Cita completada         │
   Verde         │ Paciente atendido       │
                 └─────────────────────────┘

🔴 CANCELLED     ┌─────────────────────────┐
   (Error)       │ Cita cancelada          │
   Rojo          │ Por paciente o doctor   │
                 └─────────────────────────┘

⚫ NO_SHOW       ┌─────────────────────────┐
   (Muted)       │ Paciente no asistió     │
   Gris          │ Sin aviso previo        │
                 └─────────────────────────┘
```

---

## 📊 Dashboard del Administrador

```
┌────────────────────────────────────────────────────────────┐
│              DASHBOARD ADMINISTRATIVO                       │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ CITAS    │  │ CITAS    │  │ INGRESOS │  │ DOCTORES │  │
│  │ TOTALES  │  │ HOY      │  │ TOTALES  │  │ ACTIVOS  │  │
│  │          │  │          │  │          │  │          │  │
│  │   328    │  │    15    │  │ S/45,200 │  │    24    │  │
│  │  +12%    │  │          │  │  +8.5%   │  │ de 28    │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │Pendientes│  │Confirmad.│  │Atendidas │  │Canceladas│  │
│  │    45    │  │    82    │  │   186    │  │    15    │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │            ACCIONES RÁPIDAS                        │   │
│  │  ➕ Nueva Cita    ➕ Nuevo Doctor                  │   │
│  │  ➕ Nueva Clínica ➕ Nueva Especialidad            │   │
│  └────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────┐  ┌──────────────────────────┐   │
│  │   TOP DOCTORES      │  │   RESUMEN SISTEMA        │   │
│  │                     │  │                          │   │
│  │ #1 Dr. García  4.9⭐│  │ 🏥 Clínicas:        8   │   │
│  │ #2 Dra. López  4.8⭐│  │ 💉 Especialidades: 12   │   │
│  │ #3 Dr. Pérez   4.7⭐│  │ 👥 Pacientes:     1,247 │   │
│  │ #4 Dra. Silva  4.7⭐│  │ ⭐ Rating:         4.6  │   │
│  │ #5 Dr. Torres  4.6⭐│  │                          │   │
│  └─────────────────────┘  └──────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐ │
│  │              CITAS RECIENTES                          │ │
│  ├─────────┬──────────┬──────────────┬────────┬────────┤ │
│  │Paciente │ Doctor   │ Fecha/Hora   │ Estado │ Precio │ │
│  ├─────────┼──────────┼──────────────┼────────┼────────┤ │
│  │Juan P.  │Dr. García│31/10 10:00am │🔵CONF │ S/150  │ │
│  │María L. │Dra. López│31/10 11:30am │🟡PEND │ S/200  │ │
│  │Carlos S.│Dr. Pérez │31/10 02:00pm │🔵CONF │ S/180  │ │
│  └─────────┴──────────┴──────────────┴────────┴────────┘ │
└────────────────────────────────────────────────────────────┘
```

---

## 📅 Calendario del Doctor

```
┌──────────────────────────────────────────────────────────┐
│             MI AGENDA SEMANAL - Dr. García               │
│                    Semana: 28 Oct - 3 Nov                │
└──────────────────────────────────────────────────────────┘

     LUN       MAR       MIÉ       JUE       VIE       SÁB
  ┌────────┬────────┬────────┬────────┬────────┬────────┐
08│ 🔵 J.P │        │ 🔵 M.L │        │ 🔵 C.S │        │
  │ Consul │        │ Cardio │        │ Chequeo│        │
  ├────────┼────────┼────────┼────────┼────────┼────────┤
09│ 🟢 FREE│ 🟢 FREE│ 🔵 P.R │ 🟢 FREE│ 🟢 FREE│        │
  │        │        │ Control│        │        │        │
  ├────────┼────────┼────────┼────────┼────────┼────────┤
10│ 🔵 L.T │ 🔵 A.M │ 🟢 FREE│ 🔵 S.V │ 🔵 R.G │        │
  │ Consul │ Cardio │        │ Consul │ Cardio │        │
  ├────────┼────────┼────────┼────────┼────────┼────────┤
11│ 🟢 FREE│ 🟢 FREE│ 🔵 D.P │ 🟢 FREE│ 🟢 FREE│ 🔴 BLOQ│
  │        │        │ Chequeo│        │        │ Ausente│
  ├────────┼────────┼────────┼────────┼────────┼────────┤
12│ 🔵 F.S │ 🟢 FREE│ 🟢 FREE│ 🔵 G.L │ 🔵 H.M │ 🔴 BLOQ│
  │ Consul │        │        │ Control│ Consul │ Ausente│
  └────────┴────────┴────────┴────────┴────────┴────────┘

  Leyenda:
  🟢 FREE   - Disponible para reservar
  🔵 BOOKED - Reservado (con nombre paciente)
  🔴 BLOCKED- Bloqueado/No disponible
  ⚫ HELD   - En proceso de reserva
```

---

## 🔍 Búsqueda de Doctores (Paciente)

```
┌──────────────────────────────────────────────────────────┐
│                  BUSCAR DOCTORES                          │
│                                                            │
│  ┌──────────────────────────────────────────────────┐    │
│  │ 🔍 Buscar por nombre, especialidad o clínica...  │    │
│  └──────────────────────────────────────────────────┘    │
│                                                            │
│  Filtros:                                                  │
│  [Especialidad ▼] [Clínica ▼] [Rating ▼] [Precio ▼]      │
│                                                            │
│  ┌────────────────────────────────────────────────┐      │
│  │  ┌────────┐                                    │      │
│  │  │  FOTO  │  Dr. Juan García                   │      │
│  │  │ DOCTOR │  Cardiólogo                        │      │
│  │  └────────┘  CMP: 12345                        │      │
│  │                                                 │      │
│  │  🏥 Clínica San Pablo - Av. Javier Prado 123   │      │
│  │  ⭐⭐⭐⭐⭐ 4.9 (124 reseñas)                    │      │
│  │  💼 15 años de experiencia                     │      │
│  │  💰 S/ 150 por consulta                        │      │
│  │                                                 │      │
│  │           [Ver Disponibilidad]                 │      │
│  └────────────────────────────────────────────────┘      │
│                                                            │
│  ┌────────────────────────────────────────────────┐      │
│  │  ┌────────┐                                    │      │
│  │  │  FOTO  │  Dra. María López                  │      │
│  │  │ DOCTOR │  Pediatra                          │      │
│  │  └────────┘  CMP: 54321                        │      │
│  │                                                 │      │
│  │  🏥 Clínica Lima - Av. Arequipa 456            │      │
│  │  ⭐⭐⭐⭐⭐ 4.8 (98 reseñas)                     │      │
│  │  💼 10 años de experiencia                     │      │
│  │  💰 S/ 120 por consulta                        │      │
│  │                                                 │      │
│  │           [Ver Disponibilidad]                 │      │
│  └────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────┘
```

---

## 📝 Gestión de Citas (Paciente)

```
┌──────────────────────────────────────────────────────────┐
│                    MIS CITAS                              │
│                                                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │  TOTAL   │ │ PRÓXIMAS │ │PENDIENTES│ │CONFIRMAD.│    │
│  │    12    │ │     3    │ │     1    │ │     2    │    │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘    │
│                                                            │
│  Filtros: [Estado ▼] [Fecha ▼]                           │
│                                                            │
│  ┌────────────────────────────────────────────────┐      │
│  │  ┌────────┐                                    │      │
│  │  │  FOTO  │  Dr. Juan García                   │      │
│  │  │ DOCTOR │  Cardiología                       │      │
│  │  └────────┘                                     │      │
│  │                                                 │      │
│  │  📅 Lunes, 4 de Noviembre 2024                 │      │
│  │  ⏰ 10:00 AM - 10:30 AM                        │      │
│  │  🏥 Clínica San Pablo                          │      │
│  │  📝 Motivo: Control cardiológico               │      │
│  │                                                 │      │
│  │  Estado: 🔵 CONFIRMADA                         │      │
│  │                                                 │      │
│  │  [Ver Detalle] [Reprogramar] [Cancelar]       │      │
│  └────────────────────────────────────────────────┘      │
│                                                            │
│  ┌────────────────────────────────────────────────┐      │
│  │  ┌────────┐                                    │      │
│  │  │  FOTO  │  Dra. María López                  │      │
│  │  │ DOCTOR │  Pediatría                         │      │
│  │  └────────┘                                     │      │
│  │                                                 │      │
│  │  📅 Viernes, 8 de Noviembre 2024               │      │
│  │  ⏰ 3:00 PM - 3:30 PM                          │      │
│  │  🏥 Clínica Lima                               │      │
│  │  📝 Motivo: Chequeo general                    │      │
│  │                                                 │      │
│  │  Estado: 🟡 PENDIENTE                          │      │
│  │                                                 │      │
│  │  [Ver Detalle] [Reprogramar] [Cancelar]       │      │
│  └────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────┘
```

---

## 📊 Estadísticas del Doctor

```
┌──────────────────────────────────────────────────────────┐
│              ESTADÍSTICAS - Dr. García                    │
│                       Este Mes                            │
│                                                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                  │
│  │  CITAS   │ │OCUPACIÓN │ │ INGRESOS │                  │
│  │ ATENDIDAS│ │          │ │ESTIMADOS │                  │
│  │    28    │ │   85%    │ │ S/ 4,200 │                  │
│  │ ▼ 5 cancel│ │ ████████▒│ │  +12%    │                  │
│  │ ▼ 2 no-sh.│ │          │ │          │                  │
│  └──────────┘ └──────────┘ └──────────┘                  │
│                                                            │
│  ┌──────────────────────────────────────────────────┐    │
│  │         CITAS ATENDIDAS (Últimos 6 Meses)        │    │
│  │                                                   │    │
│  │  35 │                           ╭─────╮          │    │
│  │     │                    ╭──────╯     │          │    │
│  │  30 │          ╭─────────╯            ╰───╮      │    │
│  │     │    ╭─────╯                           ╰─╮   │    │
│  │  25 │ ───╯                                    ╰─ │    │
│  │     │                                            │    │
│  │   0 └────────────────────────────────────────── │    │
│  │      May  Jun  Jul  Aug  Sep  Oct               │    │
│  └──────────────────────────────────────────────────┘    │
│                                                            │
│  ┌──────────────────────────────────────────────────┐    │
│  │      COMPARACIÓN DE ESTADOS                      │    │
│  │                                                   │    │
│  │  Atendidas   ████████████████████  28            │    │
│  │  Canceladas  ████                    5            │    │
│  │  No-Shows    ██                      2            │    │
│  │                                                   │    │
│  └──────────────────────────────────────────────────┘    │
│                                                            │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                  │
│  │PACIENTES │ │  RATING  │ │ NO-SHOW  │                  │
│  │  ÚNICOS  │ │ PROMEDIO │ │   TASA   │                  │
│  │   156    │ │ 4.9 ⭐⭐⭐│ │   5.7%   │                  │
│  └──────────┘ └──────────┘ └──────────┘                  │
│                                                            │
│  ┌────────────────────────────────────────────────┐      │
│  │         PRÓXIMAS CITAS (Siguientes 7 días)     │      │
│  ├────────────────────────────────────────────────┤      │
│  │ 📅 31/10 10:00 - Juan Pérez - Consulta         │      │
│  │ 📅 31/10 11:30 - María López - Control         │      │
│  │ 📅 1/11  09:00 - Carlos Silva - Chequeo        │      │
│  │ 📅 1/11  14:00 - Ana Torres - Consulta         │      │
│  │ 📅 2/11  10:30 - Pedro Ramírez - Control       │      │
│  └────────────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────────┘
```

---

## 🔄 Validación de 24 Horas

```
┌───────────────────────────────────────────────────┐
│       REGLA DE 24 HORAS PARA CANCELACIÓN          │
└───────────────────────────────────────────────────┘

Ejemplo:

  HOY: 30 Octubre, 3:00 PM
  CITA: 1 Noviembre, 10:00 AM
  
  Diferencia: 43 horas
  
  43h > 24h ✅ PUEDE CANCELAR/REPROGRAMAR


┌─────────────────────────────────────────────┐
│  SI DIFERENCIA > 24h                        │
│  ✅ Mostrar botones: [Reprogramar][Cancelar]│
│  ✅ Permitir acciones                        │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  SI DIFERENCIA < 24h                        │
│  ⚠️ Ocultar botones                         │
│  ⚠️ Mostrar mensaje:                        │
│     "No se puede cancelar o reprogramar     │
│      citas con menos de 24h de anticipación"│
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  SI CITA PASADA                             │
│  🚫 Ocultar todos los botones               │
│  📋 Solo mostrar información                 │
└─────────────────────────────────────────────┘
```

---

## 🎨 Responsive Design

```
┌─────────────────────────────────────────────────┐
│              MOBILE (< 768px)                    │
├─────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────┐ │
│  │            CLINICAPERU                    │ │
│  │  ☰                                   👤   │ │
│  └───────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────┐ │
│  │  [CARD 1: Citas Totales]                 │ │
│  └───────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────┐ │
│  │  [CARD 2: Ingresos]                      │ │
│  └───────────────────────────────────────────┘ │
│  ┌───────────────────────────────────────────┐ │
│  │  [CARD 3: Doctores]                      │ │
│  └───────────────────────────────────────────┘ │
│                                                  │
│  Navegación en Hamburger Menu                   │
│  Cards en 1 columna                              │
│  Botones full-width                              │
└─────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                TABLET (768px - 1024px)                    │
├──────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────┐  │
│  │  CLINICAPERU          [Search]            👤      │  │
│  └────────────────────────────────────────────────────┘  │
│  ┌──────────────────────┐ ┌──────────────────────────┐  │
│  │ [CARD 1: Citas]      │ │ [CARD 2: Ingresos]       │  │
│  └──────────────────────┘ └──────────────────────────┘  │
│  ┌──────────────────────┐ ┌──────────────────────────┐  │
│  │ [CARD 3: Doctores]   │ │ [CARD 4: Stats]          │  │
│  └──────────────────────┘ └──────────────────────────┘  │
│                                                           │
│  Sidebar visible/colapsable                               │
│  Cards en 2 columnas                                      │
└──────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                 DESKTOP (> 1024px)                           │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐ ┌──────────────────────────────────────────┐  │
│  │  SIDE   │ │  CLINICAPERU    [Search]          👤    │  │
│  │  BAR    │ └──────────────────────────────────────────┘  │
│  │         │ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐     │
│  │ 🏠 Dash │ │[CARD1]│ │[CARD2]│ │[CARD3]│ │[CARD4]│     │
│  │ 👥 Docs │ └───────┘ └───────┘ └───────┘ └───────┘     │
│  │ 🏥 Clin │ ┌─────────────────────────────────────────┐  │
│  │ ⚙️ Conf │ │          [MAIN CONTENT AREA]            │  │
│  │         │ │                                          │  │
│  └─────────┘ └─────────────────────────────────────────┘  │
│                                                              │
│  Sidebar siempre visible                                     │
│  Cards en 3-4 columnas                                       │
│  Layout completo con espacio óptimo                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Performance & Optimización

```
┌────────────────────────────────────────────────────┐
│          ESTRATEGIAS DE OPTIMIZACIÓN                │
└────────────────────────────────────────────────────┘

1. REACT QUERY (TanStack Query)
   ┌─────────────────────────────────────┐
   │  • Cache de 5 minutos               │
   │  • Revalidación en background       │
   │  • Dedupe automático de requests    │
   │  • Retry inteligente                │
   └─────────────────────────────────────┘

2. CODE SPLITTING
   ┌─────────────────────────────────────┐
   │  Admin Panel ─────→ Chunk separado  │
   │  Doctor Panel ────→ Chunk separado  │
   │  Patient Panel ───→ Chunk separado  │
   │                                      │
   │  Solo carga lo necesario por rol    │
   └─────────────────────────────────────┘

3. IMAGE OPTIMIZATION
   ┌─────────────────────────────────────┐
   │  AWS S3 ───→ CDN ───→ Cliente      │
   │            ↓                         │
   │      URLs prefirmadas                │
   │      Expiración: 5 min               │
   │      Subida directa                  │
   └─────────────────────────────────────┘

4. LAZY LOADING
   ┌─────────────────────────────────────┐
   │  Modals ──────→ Carga al abrir      │
   │  Charts ──────→ Carga al viewport   │
   │  Images ──────→ Lazy + placeholder  │
   └─────────────────────────────────────┘
```

---

**🎨 Documentación Visual Completa - ClinicaPeru**

*Creado el 31 de Octubre, 2025*

