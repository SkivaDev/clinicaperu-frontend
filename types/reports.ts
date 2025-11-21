export interface ReportFiltersState {
  startDate: Date;
  endDate: Date;
  doctorId?: string;
  specialtyId?: string;
  appointmentStatus?: string;
  paymentMethod?: string;
}

export interface AppliedFilters {
  startDate: string;
  endDate: string;
  doctorId?: string;
  specialtyId?: string;
  status?: string;
  paymentMethod?: string;
}
