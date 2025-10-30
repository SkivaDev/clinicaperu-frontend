# HU-028 — Settings & Profile Management (S3 Version)

## 📋 Resumen

Implementación completa de la funcionalidad de gestión de perfil y configuración para usuarios (Patient y Doctor). Esta feature permite actualizar información personal, cambiar contraseña y subir fotos de perfil directamente a AWS S3 mediante URLs prefirmadas.

## 🎯 Objetivo

Proporcionar a los usuarios una interfaz completa para:
- Actualizar su información de perfil
- Cambiar su contraseña de forma segura
- Subir fotos de perfil a AWS S3
- Gestionar preferencias (próximamente)

## ✅ Funcionalidades Implementadas

### 1. **Tipos TypeScript** (`types/profile.ts`)

Se crearon tipos completos para el manejo de perfiles:

```typescript
export interface UserProfile {
  id: string;
  dni: string;
  email: string;
  firstName: string;
  lastName: string;
  dayOfBirth: string;
  phone: string | null;
  gender: "MALE" | "FEMALE";
  role: "ADMIN" | "PATIENT" | "DOCTOR";
  profileImage: string | null; // URL prefirmada temporal de S3
  createdAt: string;
  updatedAt: string;
}

export interface DoctorProfile extends UserProfile {
  role: "DOCTOR";
  specialty: string;
  clinic: string;
  cmp: number;
  yearsOfExperience: number | null;
  consultationPrice: number | null;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  profileImageKey?: string; // Clave del archivo en S3
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface GenerateUploadUrlRequest {
  fileName: string;
  fileType: string;
}

export interface GenerateUploadUrlResponse {
  uploadUrl: string;
  key: string;
}
```

### 2. **Validaciones con Zod** (`lib/validations/profile.ts`)

Validaciones robustas para todos los formularios:

**updateProfileSchema:**
- Nombre y apellido: 2-50 caracteres, solo letras
- Email: formato válido
- Teléfono: 9 dígitos
- profileImageKey: debe empezar con `profile-images/`

**changePasswordSchema:**
- Contraseña actual: requerida
- Nueva contraseña: mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número
- Confirmar contraseña: debe coincidir
- Nueva contraseña debe ser diferente a la actual

**generateUploadUrlSchema:**
- fileName: requerido, máximo 255 caracteres
- fileType: solo `image/jpeg`, `image/png`, `image/webp`

**Helper: getPasswordStrength()**
- Evalúa la fortaleza de la contraseña (Débil/Media/Fuerte)
- Retorna score, label y color

### 3. **Hooks Custom**

#### `useProfile` (`hooks/useProfile.ts`)
Hook para obtener el perfil del usuario autenticado.

**Características:**
- Consume `GET /users/profile`
- Caché de 2 minutos (la URL prefirmada expira en 5 min)
- Retry automático (2 intentos)
- Retorna `UserProfile` o `DoctorProfile` según el rol

**Uso:**
```typescript
const { profile, isLoading, isError, error, refetch } = useProfile();
```

#### `useUpdateProfile` (`hooks/useUpdateProfile.ts`)
Hook para actualizar el perfil.

**Características:**
- Consume `PUT /users/profile`
- Invalida caché del perfil y auth
- Toast de éxito/error
- Envía `profileImageKey` (no URL)

**Uso:**
```typescript
const { updateProfile, isUpdating, isSuccess } = useUpdateProfile();

updateProfile({
  firstName: 'Juan',
  email: 'juan@example.com',
  profileImageKey: 'profile-images/user-123/abc-image.jpg'
});
```

#### `useChangePassword` (`hooks/useChangePassword.ts`)
Hook para cambiar contraseña.

**Características:**
- Consume `PUT /users/password`
- Logout automático después del cambio
- Limpia localStorage y cookies
- Redirige al login después de 2 segundos
- Toast de éxito/error

**Uso:**
```typescript
const { changePassword, isChanging } = useChangePassword();

changePassword({
  currentPassword: 'old123',
  newPassword: 'New123456',
  confirmPassword: 'New123456'
});
```

#### `useGenerateUploadUrl` (`hooks/useGenerateUploadUrl.ts`)
Hook para generar URL prefirmada y subir a S3.

**Características:**
- Consume `POST /uploads/generate-presigned-url`
- Función helper `uploadToS3` para subir archivo
- Manejo de errores
- No envía credenciales a S3

**Uso:**
```typescript
const { generateUploadUrlAsync, uploadToS3 } = useGenerateUploadUrl();

// 1. Generar URL
const { uploadUrl, key } = await generateUploadUrlAsync({
  fileName: 'profile.jpg',
  fileType: 'image/jpeg'
});

// 2. Subir a S3
await uploadToS3(file, uploadUrl);

// 3. Guardar key en el formulario
```

### 4. **Componentes**

#### `ImageUploadPreview` (`components/settings/ImageUploadPreview.tsx`)

Componente inteligente para subir imágenes a S3.

**Props:**
- `defaultValue`: URL prefirmada del perfil actual
- `onChange`: Callback con la key de S3
- `disabled`: Deshabilitar componente

**Características:**
- ✅ Preview local con `URL.createObjectURL`
- ✅ Validación de tipo (JPEG, PNG, WEBP)
- ✅ Validación de tamaño (máx 5MB)
- ✅ Flujo completo: Seleccionar → Generar URL → Subir a S3 → Devolver key
- ✅ Barra de progreso durante subida
- ✅ Estados: idle, uploading, success, error
- ✅ Iconos de estado (CheckCircle, AlertCircle)
- ✅ Botones: Seleccionar, Subir, Eliminar

**Flujo de subida:**
1. Usuario selecciona archivo
2. Se muestra preview local
3. Usuario hace clic en "Subir"
4. Se genera URL prefirmada del backend
5. Se sube archivo directamente a S3
6. Se notifica al padre con la `key`

#### `PasswordStrengthIndicator` (`components/settings/PasswordStrengthIndicator.tsx`)

Indicador visual de fortaleza de contraseña.

**Props:**
- `password`: Contraseña a evaluar

**Características:**
- ✅ Barra de progreso con colores (rojo/amarillo/verde)
- ✅ Iconos según fortaleza (ShieldAlert/Shield/ShieldCheck)
- ✅ Lista de requisitos con checkmarks
- ✅ Evaluación en tiempo real

**Requisitos mostrados:**
- Mínimo 8 caracteres
- Al menos una mayúscula
- Al menos una minúscula
- Al menos un número

#### `ProfileForm` (`components/settings/ProfileForm.tsx`)

Formulario reutilizable para actualizar perfil.

**Props:**
- `profile`: UserProfile o DoctorProfile
- `onSuccess`: Callback opcional al guardar

**Características:**
- ✅ Reutilizable para Patient y Doctor
- ✅ Integración con `ImageUploadPreview`
- ✅ Campos editables: nombre, apellido, email, teléfono
- ✅ Campos readonly: DNI, fecha de nacimiento
- ✅ Campos readonly adicionales para Doctor: CMP, especialidad, clínica
- ✅ Validación con react-hook-form + zod
- ✅ Solo envía campos modificados
- ✅ Botón deshabilitado si no hay cambios
- ✅ Loading state durante guardado

**Secciones:**
1. **Foto de Perfil**: Card con ImageUploadPreview
2. **Información Personal**: Nombre, apellido, email, teléfono
3. **Información de Solo Lectura**: DNI, fecha nacimiento, (Doctor) CMP, especialidad, clínica

#### `ChangePasswordForm` (`components/settings/ChangePasswordForm.tsx`)

Formulario para cambiar contraseña.

**Características:**
- ✅ Campos: contraseña actual, nueva, confirmar
- ✅ Botones show/hide password (eye icon)
- ✅ Integración con `PasswordStrengthIndicator`
- ✅ Validación en tiempo real
- ✅ Advertencia sobre logout automático
- ✅ Loading state durante cambio

**Validaciones:**
- Contraseña actual requerida
- Nueva contraseña: mínimo 8 chars, 1 mayúscula, 1 minúscula, 1 número
- Nueva contraseña diferente a la actual
- Confirmación debe coincidir

### 5. **Páginas**

#### `/patient/settings` (`app/patient/settings/page.tsx`)
#### `/doctor/settings` (`app/doctor/settings/page.tsx`)

Ambas páginas son idénticas y reutilizan los mismos componentes.

**Características:**
- ✅ Sistema de tabs: Perfil, Seguridad, Preferencias
- ✅ Loading state con spinner
- ✅ Error state con botón retry
- ✅ Animaciones suaves
- ✅ Responsive

**Tabs:**
1. **Perfil**: `ProfileForm` con toda la información del usuario
2. **Seguridad**: `ChangePasswordForm` para cambiar contraseña
3. **Preferencias**: Placeholder para futuras preferencias

## 🎨 Diseño y UX

### Colores Utilizados

**Tema Claro/Oscuro:**
- `primary`: Azul para elementos principales
- `info`: Azul claro para información
- `success`: Verde para estados exitosos
- `warning`: Amarillo para advertencias
- `error`: Rojo para errores
- `muted`: Grises para fondos y texto secundario

### Animaciones

```css
/* Ya definidas en globals.css */
.animate-slide-down
.animate-fade-in
```

### Responsive Design

- **Mobile (< 768px):** Tabs con iconos, formularios en 1 columna
- **Tablet (768px - 1024px):** Formularios en 2 columnas
- **Desktop (> 1024px):** Layout completo

## 🔗 Integración con el Backend

### Endpoints Esperados

#### 1. GET /users/profile

**Headers:**
- `Authorization`: Cookie con JWT (automático)

**Response:**
```json
{
  "statusCode": 200,
  "message": "Perfil obtenido exitosamente",
  "data": {
    "id": "uuid",
    "dni": "12345678",
    "email": "user@example.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "dayOfBirth": "1990-01-15",
    "phone": "999999999",
    "gender": "MALE",
    "role": "PATIENT",
    "profileImage": "https://s3.amazonaws.com/bucket/profile-images/...?X-Amz-...",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

**Para Doctor, agregar:**
```json
{
  "specialty": "Cardiología",
  "clinic": "Clínica San Pablo",
  "cmp": 12345,
  "yearsOfExperience": 10,
  "consultationPrice": 150.00
}
```

#### 2. PUT /users/profile

**Headers:**
- `Authorization`: Cookie con JWT

**Body:**
```json
{
  "firstName": "Juan",
  "lastName": "Pérez García",
  "email": "juan@example.com",
  "phone": "999999999",
  "profileImageKey": "profile-images/user-123/abc-image.jpg"
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Perfil actualizado exitosamente",
  "data": { /* UserProfile actualizado */ }
}
```

#### 3. PUT /users/password

**Headers:**
- `Authorization`: Cookie con JWT

**Body:**
```json
{
  "currentPassword": "Old123456",
  "newPassword": "New123456",
  "confirmPassword": "New123456"
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "Contraseña actualizada exitosamente"
}
```

#### 4. POST /uploads/generate-presigned-url

**Headers:**
- `Authorization`: Cookie con JWT

**Body:**
```json
{
  "fileName": "profile.jpg",
  "fileType": "image/jpeg"
}
```

**Response:**
```json
{
  "statusCode": 200,
  "message": "URL generada exitosamente",
  "data": {
    "uploadUrl": "https://s3.amazonaws.com/bucket/profile-images/...?X-Amz-...",
    "key": "profile-images/user-123/uuid-profile.jpg"
  }
}
```

**Subida a S3:**
```javascript
// El frontend hace PUT directo a la uploadUrl
PUT uploadUrl
Headers: { 'Content-Type': 'image/jpeg' }
Body: File (binary)
```

## 📁 Estructura de Archivos

```
clinicaperu-frontend/
├── app/
│   ├── patient/
│   │   └── settings/
│   │       └── page.tsx                 # Página de settings para pacientes
│   └── doctor/
│       └── settings/
│           └── page.tsx                 # Página de settings para doctores
├── components/
│   ├── settings/
│   │   ├── ImageUploadPreview.tsx       # Subida de imágenes a S3
│   │   ├── PasswordStrengthIndicator.tsx # Indicador de fortaleza
│   │   ├── ProfileForm.tsx              # Formulario de perfil
│   │   └── ChangePasswordForm.tsx       # Formulario de contraseña
│   └── ui/
│       └── tabs.tsx                     # Componente de tabs (Radix UI)
├── hooks/
│   ├── useProfile.ts                    # Hook para obtener perfil
│   ├── useUpdateProfile.ts              # Hook para actualizar perfil
│   ├── useChangePassword.ts             # Hook para cambiar contraseña
│   └── useGenerateUploadUrl.ts          # Hook para URLs de S3
├── lib/
│   └── validations/
│       └── profile.ts                   # Schemas de validación
├── types/
│   └── profile.ts                       # Tipos TypeScript
└── HU-028-SETTINGS-PROFILE.md          # Esta documentación
```

## 🚀 Cómo Usar

### Para Desarrolladores

#### 1. Instalar dependencias faltantes

```bash
pnpm add @radix-ui/react-tabs sonner
```

#### 2. Usar el hook de perfil

```typescript
import { useProfile } from '@/hooks/useProfile';

const { profile, isLoading, isError, refetch } = useProfile();

if (isLoading) return <Loader />;
if (isError) return <Error />;

console.log(profile.firstName); // Juan
```

#### 3. Actualizar perfil

```typescript
import { useUpdateProfile } from '@/hooks/useUpdateProfile';

const { updateProfile, isUpdating } = useUpdateProfile();

const handleSubmit = (data) => {
  updateProfile(data, {
    onSuccess: () => console.log('Perfil actualizado')
  });
};
```

#### 4. Subir imagen a S3

```typescript
import { ImageUploadPreview } from '@/components/settings/ImageUploadPreview';

<ImageUploadPreview
  defaultValue={profile.profileImage}
  onChange={(key) => setProfileImageKey(key)}
  disabled={isUpdating}
/>
```

### Para Usuarios

#### Paciente:
1. Iniciar sesión como paciente
2. Navegar a **"Configuración"** desde el sidebar
3. **Tab Perfil:**
   - Actualizar foto de perfil
   - Editar nombre, email, teléfono
   - Ver información de solo lectura (DNI, fecha nacimiento)
4. **Tab Seguridad:**
   - Cambiar contraseña
   - Ver indicador de fortaleza
5. Hacer clic en **"Guardar Cambios"**

#### Doctor:
1. Iniciar sesión como doctor
2. Navegar a **"Configuración"** desde el sidebar
3. **Tab Perfil:**
   - Actualizar foto de perfil
   - Editar nombre, email, teléfono
   - Ver información de solo lectura (DNI, CMP, especialidad, clínica)
4. **Tab Seguridad:**
   - Cambiar contraseña
5. Hacer clic en **"Guardar Cambios"**

## 🔐 Seguridad

### Implementado en Frontend:
- ✅ Validación client-side con Zod
- ✅ Subida directa a S3 (no pasa por backend)
- ✅ URLs prefirmadas con expiración (5 min)
- ✅ Validación de tipo y tamaño de archivo
- ✅ Logout automático al cambiar contraseña
- ✅ No se envían credenciales a S3

### Esperado en Backend:
- ✅ Rate limiting (5 req/min en /users, 10 req/min en /uploads)
- ✅ Validación de JWT en todos los endpoints
- ✅ Validación de campos readonly
- ✅ Hash de contraseñas con bcrypt
- ✅ Audit log para cambios de email/contraseña
- ✅ URLs prefirmadas con expiración corta

## 📊 Performance

- ✅ Caché de 2 minutos en React Query
- ✅ Solo se envían campos modificados
- ✅ Subida directa a S3 (no sobrecarga backend)
- ✅ Preview local de imágenes (no espera subida)
- ✅ Lazy loading de tabs
- ✅ Optimistic updates en formularios

## 🧪 Testing Recomendado

### Tests E2E (Playwright/Cypress)

```typescript
test('Patient can update profile', async ({ page }) => {
  await page.goto('/patient/settings');
  await page.fill('#firstName', 'Juan Carlos');
  await page.click('button:has-text("Guardar Cambios")');
  await expect(page.getByText('Perfil actualizado exitosamente')).toBeVisible();
});

test('User can change password and logout', async ({ page }) => {
  await page.goto('/patient/settings');
  await page.click('button:has-text("Seguridad")');
  await page.fill('#currentPassword', 'Old123456');
  await page.fill('#newPassword', 'New123456');
  await page.fill('#confirmPassword', 'New123456');
  await page.click('button:has-text("Actualizar Contraseña")');
  await expect(page).toHaveURL('/auth/login');
});

test('User can upload profile image', async ({ page }) => {
  await page.goto('/patient/settings');
  await page.setInputFiles('input[type="file"]', 'test-image.jpg');
  await page.click('button:has-text("Subir")');
  await expect(page.getByText('Imagen subida correctamente')).toBeVisible();
});
```

### Tests Unitarios (Jest/Vitest)

```typescript
describe('useProfile', () => {
  it('should fetch profile successfully', async () => {
    const { result } = renderHook(() => useProfile());
    await waitFor(() => expect(result.current.profile).toBeDefined());
  });
});

describe('PasswordStrengthIndicator', () => {
  it('should show weak for short password', () => {
    render(<PasswordStrengthIndicator password="123" />);
    expect(screen.getByText('Débil')).toBeInTheDocument();
  });
});
```

## 🐛 Troubleshooting

### Error: "Cannot find module '@radix-ui/react-tabs'"

**Solución:**
```bash
pnpm add @radix-ui/react-tabs
```

### Error: "No se pudo generar URL de subida"

**Causas posibles:**
1. Backend no implementó `/uploads/generate-presigned-url`
2. Rate limiting excedido
3. Tipo de archivo no permitido

**Solución:**
- Verificar que el backend esté corriendo
- Esperar 1 minuto antes de reintentar
- Verificar que el archivo sea JPEG, PNG o WEBP

### Error: "Error al subir la imagen a S3"

**Causas posibles:**
1. URL prefirmada expiró (5 min)
2. Problemas de CORS en S3
3. Tamaño de archivo excede límite

**Solución:**
- Generar nueva URL
- Verificar configuración de CORS en S3
- Reducir tamaño de imagen (máx 5MB)

### La imagen no se actualiza después de subir

**Solución:**
- Hacer clic en "Guardar Cambios" después de subir
- El componente solo notifica la `key`, el formulario debe enviarla

## 🔄 Próximas Mejoras

- [ ] Tab de Preferencias funcional
- [ ] Notificaciones por email
- [ ] Tema claro/oscuro manual
- [ ] Idioma (ES/EN)
- [ ] Historial de cambios
- [ ] Autenticación de dos factores (2FA)
- [ ] Recorte de imagen antes de subir
- [ ] Compresión automática de imágenes

## 📝 Notas Técnicas

### Dependencias Utilizadas

```json
{
  "@radix-ui/react-tabs": "^1.x.x",
  "@tanstack/react-query": "^5.x.x",
  "react-hook-form": "^7.x.x",
  "@hookform/resolvers": "^3.x.x",
  "zod": "^3.x.x",
  "sonner": "^1.x.x",
  "lucide-react": "^0.x.x",
  "axios": "^1.x.x",
  "date-fns": "^3.x.x"
}
```

### Flujo Completo de Subida de Imagen

1. **Frontend**: Usuario selecciona imagen
2. **Frontend**: Validación local (tipo, tamaño)
3. **Frontend**: Preview local con `URL.createObjectURL`
4. **Frontend → Backend**: `POST /uploads/generate-presigned-url`
5. **Backend → S3**: Genera URL prefirmada (PUT)
6. **Backend → Frontend**: Retorna `{ uploadUrl, key }`
7. **Frontend → S3**: `PUT uploadUrl` con archivo binario
8. **Frontend**: Guarda `key` en estado del formulario
9. **Frontend → Backend**: `PUT /users/profile` con `profileImageKey`
10. **Backend**: Guarda `profileImageKey` en BD
11. **Backend → Frontend**: Retorna perfil actualizado con nueva URL prefirmada

### Seguridad de URLs Prefirmadas

- **Expiración**: 5 minutos (configurable en backend)
- **Permisos**: Solo PUT para subida, GET para descarga
- **Scope**: Limitado a la carpeta del usuario
- **Key format**: `profile-images/<userId>/<uuid>-<filename>`

## 📞 Soporte

Para dudas o problemas con esta implementación, contactar al equipo de desarrollo o revisar la documentación del proyecto principal.

---

**Fecha de implementación:** Octubre 2024  
**Versión:** 1.0.0  
**Estado:** ✅ Completado  
**Dependencias:** AWS S3 ✅, Rate Limiting ✅, JWT Auth ✅
