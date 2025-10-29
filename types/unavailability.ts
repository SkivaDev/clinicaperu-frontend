export interface DoctorUnavailability {
  id: string;
  startAt: Date;
  endAt: Date;
  reason?: string;
  doctorId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateUnavailabilityRequest {
  startAt: Date;
  endAt: Date;
  reason?: string;
}

export interface UpdateUnavailabilityRequest {
  startAt?: Date;
  endAt?: Date;
  reason?: string;
}
