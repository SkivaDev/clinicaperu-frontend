import { User } from "./auth";
import { Doctor } from "./doctor";
import { Appointment } from "./appointment";

export enum RecordType {
  CONSULTATION = "CONSULTATION",
  FOLLOW_UP = "FOLLOW_UP",
  EMERGENCY = "EMERGENCY"
}

export interface VitalSigns {
  bloodPressure?: string; // e.g., "120/80"
  heartRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
}

export interface MedicalRecordAttachment {
  key: string;
  name: string;
  uploadedAt: string;
  size: number;
}

export interface MedicalRecord {
  id: string;
  appointmentId: string;
  recordDate: string;
  recordType: RecordType;
  
  // Medical data
  diagnosis: string;
  prescription?: string;
  notes?: string;
  vitalSigns?: VitalSigns;
  
  // Attachments
  attachments: MedicalRecordAttachment[];
  
  // Relations
  appointment?: Appointment;
  createdById: string;
  createdBy?: Doctor;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface MedicalRecordListResponse {
  records: MedicalRecord[];
  total: number;
  page: number;
  limit: number;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  key: string;
  expiresIn: number;
}

export interface DownloadUrlResponse {
  downloadUrl: string;
  expiresIn: number;
}

export interface MedicalRecordAccessLog {
  id: string;
  recordId: string;
  userId: string;
  action: "CREATE" | "VIEW" | "DOWNLOAD_FILE" | "UPLOAD_FILE";
  metadata?: any;
  createdAt: string;
}
