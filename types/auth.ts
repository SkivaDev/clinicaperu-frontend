export interface User {
  id: string;
  dni: string;
  email: string;
  firstName: string;
  lastName: string;
  dayOfBirth: string;
  phone: string | null;
  gender: "MALE" | "FEMALE";
  role: "ADMIN" | "PATIENT" | "DOCTOR";
  isActive: boolean;
  profileImage: string | null;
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
  firstName: string;
  lastName: string;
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
