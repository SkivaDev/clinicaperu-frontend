import { Appointment } from "../../types/appointment";
import { User } from "../../types/auth";
import { Doctor } from "../../types/doctor";

// Mock User (Doctor)
export const mockDoctorUser: User = {
  id: "doc-123",
  dni: "12345678",
  email: "doctor@clinicaperu.com",
  firstName: "Carlos",
  lastName: "Mendoza",
  dayOfBirth: "1980-05-15T00:00:00Z",
  phone: "+51999888777",
  gender: "MALE",
  role: "DOCTOR",
  isActive: true,
  profileImage: "https://randomuser.me/api/portraits/men/32.jpg",
  createdAt: "2023-01-01T00:00:00Z",
  updatedAt: "2023-01-01T00:00:00Z",
};

// Mock Doctor Profile
export const mockDoctorProfile: Doctor = {
  id: "doc-profile-123",
  cmp: 12345,
  isActive: true,
  yearsOfExperience: 15,
  consultationPrice: 150.0,
  attendedAppointments: 1240,
  attendedPatients: 850,
  rating: 4.8,
  createdAt: "2023-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  user: mockDoctorUser,
  specialty: {
    id: "spec-1",
    name: "Cardiología",
    description: "Especialista en el corazón",
    isActive: true,
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2023-01-01T00:00:00Z",
    doctorsCount: 5,
    activeDoctorsCount: 4,
    upComingAppointmentsCount: 12,
  },
  clinic: {
    id: "clinic-1",
    name: "Clínica Perú - Sede Central",
    address: "Av. Javier Prado Este 1234, San Isidro",
    ubigeoDept: "15",
    ubigeoProv: "01",
    ubigeoDist: "31",
    phone: "+51-1-2345678",
    email: "contacto@clinicaperu.com",
    isActive: true,
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2023-01-01T00:00:00Z",
  },
};

// Mock Patients
export const mockPatients: User[] = [
  {
    id: "pat-1",
    dni: "87654321",
    email: "juan.perez@example.com",
    firstName: "Juan",
    lastName: "Pérez",
    dayOfBirth: "1990-03-20T00:00:00Z",
    phone: "+51987654321",
    gender: "MALE",
    role: "PATIENT",
    isActive: true,
    profileImage: "https://randomuser.me/api/portraits/men/45.jpg",
    createdAt: "2023-06-15T00:00:00Z",
    updatedAt: "2023-06-15T00:00:00Z",
  },
  {
    id: "pat-2",
    dni: "11223344",
    email: "maria.gonzalez@example.com",
    firstName: "María",
    lastName: "González",
    dayOfBirth: "1985-07-10T00:00:00Z",
    phone: "+51912345678",
    gender: "FEMALE",
    role: "PATIENT",
    isActive: true,
    profileImage: "https://randomuser.me/api/portraits/women/68.jpg",
    createdAt: "2023-08-20T00:00:00Z",
    updatedAt: "2023-08-20T00:00:00Z",
  },
  {
    id: "pat-3",
    dni: "99887766",
    email: "luis.rodriguez@example.com",
    firstName: "Luis",
    lastName: "Rodríguez",
    dayOfBirth: "1975-11-05T00:00:00Z",
    phone: "+51955443322",
    gender: "MALE",
    role: "PATIENT",
    isActive: true,
    profileImage: null,
    createdAt: "2023-09-10T00:00:00Z",
    updatedAt: "2023-09-10T00:00:00Z",
  },
];

// Mock Appointments (Today)
const today = new Date();
today.setHours(0, 0, 0, 0);

export const mockAppointments: Appointment[] = [
  {
    id: "appt-1",
    status: "CONFIRMED" as any,
    reason: "Control de hipertensión",
    notes: "Paciente refiere mareos ocasionales",
    createdAt: new Date(today.getTime() - 86400000 * 2), // Created 2 days ago
    updatedAt: new Date(today.getTime() - 86400000),
    confirmedAt: new Date(today.getTime() - 86400000),
    slot: {
      id: "slot-1",
      startAt: new Date(today.getTime() + 9 * 3600000), // 09:00 AM
      endAt: new Date(today.getTime() + 9.5 * 3600000), // 09:30 AM
      status: "BOOKED" as any,
      holdExpiresAt: null,
      createdAt: new Date(today.getTime() - 86400000 * 5),
      scheduleId: "sched-1",
    },
    doctor: mockDoctorProfile,
    user: mockPatients[0],
  },
  {
    id: "appt-2",
    status: "ATTENDED" as any,
    reason: "Dolor torácico leve",
    notes: "Primera consulta",
    createdAt: new Date(today.getTime() - 86400000 * 3),
    updatedAt: new Date(today.getTime() + 10.5 * 3600000),
    confirmedAt: new Date(today.getTime() - 86400000 * 2),
    attendedAt: new Date(today.getTime() + 10.5 * 3600000), // 10:30 AM (Already attended)
    slot: {
      id: "slot-2",
      startAt: new Date(today.getTime() + 10 * 3600000), // 10:00 AM
      endAt: new Date(today.getTime() + 10.5 * 3600000), // 10:30 AM
      status: "BOOKED" as any,
      holdExpiresAt: null,
      createdAt: new Date(today.getTime() - 86400000 * 5),
      scheduleId: "sched-1",
    },
    doctor: mockDoctorProfile,
    user: mockPatients[1],
  },
  {
    id: "appt-3",
    status: "PENDING" as any,
    reason: "Chequeo general",
    notes: null,
    createdAt: new Date(today.getTime() - 3600000), // Created 1 hour ago
    updatedAt: new Date(today.getTime() - 3600000),
    slot: {
      id: "slot-3",
      startAt: new Date(today.getTime() + 11 * 3600000), // 11:00 AM
      endAt: new Date(today.getTime() + 11.5 * 3600000), // 11:30 AM
      status: "BOOKED" as any,
      holdExpiresAt: null,
      createdAt: new Date(today.getTime() - 86400000 * 5),
      scheduleId: "sched-1",
    },
    doctor: mockDoctorProfile,
    user: mockPatients[2],
  },
  {
    id: "appt-4",
    status: "CANCELLED" as any,
    reason: "Consulta de seguimiento",
    notes: "Cancelado por el paciente",
    createdAt: new Date(today.getTime() - 86400000 * 4),
    updatedAt: new Date(today.getTime() - 43200000),
    cancelledAt: new Date(today.getTime() - 43200000),
    slot: {
      id: "slot-4",
      startAt: new Date(today.getTime() + 12 * 3600000), // 12:00 PM
      endAt: new Date(today.getTime() + 12.5 * 3600000), // 12:30 PM
      status: "FREE" as any, // Slot freed
      holdExpiresAt: null,
      createdAt: new Date(today.getTime() - 86400000 * 5),
      scheduleId: "sched-1",
    },
    doctor: mockDoctorProfile,
    user: mockPatients[0],
  },
];

// Mock Dashboard Stats
export const mockDashboardStats = {
  appointmentsToday: 3, // Excluding cancelled
  pendingReports: 1, // appt-2 is attended but maybe report not done (simulated logic)
  totalPatients: mockDoctorProfile.attendedPatients,
  rating: mockDoctorProfile.rating,
};
