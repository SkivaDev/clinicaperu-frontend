export interface User {
  id: string;
  dni: string;
  email: string;
  names: string;
  fatherSurname: string;
  motherSurname: string;
  dayOfBirth: string;
  phone?: string;
  gender: "MALE" | "FEMALE";
  role: "ADMIN" | "PATIENT" | "DOCTOR";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  dni: string;
  password: string;
}

export interface RegisterRequest {
  dni: string;
  email: string;
  password: string;
  names: string;
  fatherSurname: string;
  motherSurname: string;
  dayOfBirth: string;
  phone?: string;
  gender: "MALE" | "FEMALE";
}

export interface AuthResponse {
  statusCode: number;
  message: string;
  data: {
    access_token: string;
    user: User;
    redirectTo: string;
  };
}
