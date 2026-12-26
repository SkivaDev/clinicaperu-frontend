# 🏥 Clínica Perú — Web

Interfaz de un sistema de citas médicas con tres roles: paciente, doctor y
administrador. Consume la [API en NestJS](https://github.com/SkivaDev/clinicaperu-backend).

[**Probar la aplicación**](https://app.clinicaperu.org) ·
[**Documentación de la API**](https://api.clinicaperu.org/api/docs)

## Demo

Se inicia sesión con el **DNI**. Todos los datos son ficticios.

| Rol      | DNI        | Contraseña                  |
| -------- | ---------- | --------------------------- |
| Paciente | `87654321` | `Paciente2026` |
| Doctor   | `44556677` | `Doctor2026`   |

> La API usa un plan gratuito: la primera petición puede tardar unos 30
> segundos mientras despierta.

## Pantallas

**Reserva de citas (paciente)**

![Horarios disponibles por doctor con botón para reservar](.github/capturas/reserva.png)

**Agenda del doctor**

![Calendario mensual del doctor con citas y turnos libres](.github/capturas/agenda.png)

**Panel del administrador**

![Panel con totales de citas, ingresos, doctores y accesos rápidos](.github/capturas/panel-administrador.png)

| Rol | Qué incluye |
| --- | --- |
| Paciente | Búsqueda de doctores, disponibilidad, citas, pagos simulados e historial médico |
| Doctor | Panel, agenda, citas, pacientes, expedientes, días no disponibles y estadísticas |
| Administrador | Clínicas y consultorios, especialidades, doctores y horarios, pacientes, cobros y reportes |

## Tecnologías

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 ·
TanStack Query · Zustand · React Hook Form + Zod · Radix UI · Recharts

## Cómo está organizado

```
app/          rutas por rol: auth, patient, doctor, admin
components/   componentes por dominio y piezas de interfaz (ui/)
hooks/        acceso a la API con TanStack Query
lib/          cliente HTTP y utilidades
store/        estado global con Zustand
```

La sesión viaja en cookies `HttpOnly`. El cliente HTTP renueva el token cuando
caduca, y los permisos los valida siempre la API.

## Ejecutarlo en local

Necesitas Node.js 20.9 o superior, pnpm 10 y la
[API](https://github.com/SkivaDev/clinicaperu-backend) en `http://localhost:3000`.

```bash
git clone https://github.com/SkivaDev/clinicaperu-frontend.git
cd clinicaperu-frontend
pnpm install
cp .env.example .env.local
pnpm dev
```

Abre `http://localhost:4321`.

## Sobre este proyecto

Proyecto personal desarrollado de principio a fin, con datos ficticios. Integré
herramientas de IA en mi flujo de trabajo para escribir código, aprender
tecnologías nuevas y resolver bloqueos técnicos más rápido.

## Autor

**Fabrizio Ortiz Orellana** —
[LinkedIn](https://www.linkedin.com/in/fabri-ort-orellana/)
