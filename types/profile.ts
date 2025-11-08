// types/profile.ts

/**
 * Perfil base del usuario
 */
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

/**
 * Perfil extendido para doctores
 */
export interface DoctorProfile extends UserProfile {
  role: "DOCTOR";
  doctor: {
    cmp: number;
    specialty: {
      id: string;
      name: string;
    };
    clinic: {
      id: string;
      name: string;
    };
    yearsOfExperience: number | null;
    consultationPrice: number | null;
  };
}

/**
 * DTO para actualizar perfil
 */
export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  profileImageKey?: string; // Clave del archivo en S3
}

/**
 * DTO para cambiar contraseña
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * DTO para generar URL de subida
 */
export interface GenerateUploadUrlRequest {
  fileName: string;
  fileType: string;
}

/**
 * Respuesta de generación de URL
 */
export interface GenerateUploadUrlResponse {
  uploadUrl: string;
  key: string;
}

/**
 * Respuesta del backend para profile
 */
export interface ProfileResponse {
  statusCode: number;
  message: string;
  data: UserProfile | DoctorProfile;
}

/**
 * Respuesta del backend para cambio de contraseña
 */
export interface ChangePasswordResponse {
  statusCode: number;
  message: string;
}

/**
 * Respuesta del backend para generar URL
 */
export interface GenerateUploadUrlApiResponse {
  statusCode: number;
  message: string;
  data: GenerateUploadUrlResponse;
}
