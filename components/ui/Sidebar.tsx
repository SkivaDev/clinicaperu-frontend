"use client";
import React, { ReactNode } from "react";
import {
  LayoutDashboard,
  Stethoscope,
  Building2,
  Users,
  FileText,
  Settings,
  User,
  BriefcaseMedical,
  Calendar,
  Search,
  CalendarCheck,
  FolderOpen,
  CreditCard,
  UserCheck,
  Clock,
  CalendarX,
  UserPlus,
  BarChart3,
} from "lucide-react";
import SidebarItem from "./SidebarItem";
// import { User as UserInfo} from "@/types/auth";

export type UserType = "admin" | "doctor" | "patient";

export type NavItem = {
  name: string;
  href: string;
  icon: ReactNode;
};

export type UserInfo = {
  firstName: string | undefined;
  lastName: string | undefined;
  role: string | undefined;
  profileImage: string | null | undefined;
};

type SidebarProps = {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  userType: UserType;
  userInfo?: UserInfo;
};

// Configuración de navegación por tipo de usuario
const getNavigationConfig = (userType: UserType): NavItem[] => {
  switch (userType) {
    case "admin":
      return [
        {
          name: "Dashboard",
          href: "/admin/dashboard",
          icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
          name: "Especialidades",
          href: "/admin/specialties",
          icon: <BriefcaseMedical className="h-5 w-5" />,
        },
        {
          name: "Clinicas",
          href: "/admin/clinics",
          icon: <Building2 className="h-5 w-5" />,
        },
        {
          name: "Doctores",
          href: "/admin/doctors",
          icon: <Stethoscope className="h-5 w-5" />,
        },
        {
          name: "Pacientes",
          href: "/admin/patients",
          icon: <Users className="h-5 w-5" />,
        },
        // {
        //   name: "Reportes",
        //   href: "/admin/reports",
        //   icon: <BarChart3 className="h-5 w-5" />,
        // },
        // {
        //   name: "Configuración",
        //   href: "/admin/settings",
        //   icon: <Settings className="h-5 w-5" />,
        // },
      ];

    case "doctor":
      return [
        {
          name: "Dashboard",
          href: "/doctor/dashboard",
          icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
          name: "Mi Agenda",
          href: "/doctor/schedule",
          icon: <Calendar className="h-5 w-5" />,
        },
        {
          name: "Gestión de Horarios",
          href: "/doctor/availability",
          icon: <Clock className="h-5 w-5" />,
        },
        {
          name: "Días No Disponibles",
          href: "/doctor/unavailable-days",
          icon: <CalendarX className="h-5 w-5" />,
        },
        {
          name: "Reservar para Paciente",
          href: "/doctor/book-appointment",
          icon: <UserPlus className="h-5 w-5" />,
        },
        {
          name: "Mis Pacientes",
          href: "/doctor/patients",
          icon: <Users className="h-5 w-5" />,
        },
        {
          name: "Expedientes Médicos",
          href: "/doctor/medical-records",
          icon: <FolderOpen className="h-5 w-5" />,
        },
        {
          name: "Mis Estadísticas",
          href: "/doctor/statistics",
          icon: <BarChart3 className="h-5 w-5" />,
        },
        {
          name: "Configuración",
          href: "/doctor/settings",
          icon: <Settings className="h-5 w-5" />,
        },
      ];

    case "patient":
      return [
        {
          name: "Dashboard",
          href: "/patient/dashboard",
          icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
          name: "Buscar Doctores",
          href: "/patient/search-doctors",
          icon: <Search className="h-5 w-5" />,
        },
        {
          name: "Disponibilidad",
          href: "/patient/availability",
          icon: <CalendarCheck className="h-5 w-5" />,
        },
        {
          name: "Mis Citas",
          href: "/patient/appointments",
          icon: <Calendar className="h-5 w-5" />,
        },
        {
          name: "Historial Médico",
          href: "/patient/medical-history",
          icon: <FolderOpen className="h-5 w-5" />,
        },
        {
          name: "Mis Pagos",
          href: "/patient/payments",
          icon: <CreditCard className="h-5 w-5" />,
        },
        {
          name: "Mis Doctores",
          href: "/patient/my-doctors",
          icon: <UserCheck className="h-5 w-5" />,
        },
        {
          name: "Configuración",
          href: "/patient/settings",
          icon: <Settings className="h-5 w-5" />,
        },
      ];

    default:
      return [];
  }
};

// Información por defecto del usuario si no se proporciona
const getDefaultUserInfo = (userType: UserType): UserInfo => {
  switch (userType) {
    case "admin":
      return { firstName: "Admin User", lastName: "Admin User", role: "ADMIN", profileImage: null };
    case "doctor":
      return { firstName: "Dr. John Doe", lastName: "Dr. John Doe", role: "DOCTOR", profileImage: null };
    case "patient":
      return { firstName: "Patient User", lastName: "Patient User", role: "PATIENT", profileImage: null };
    default:
      return { firstName: "User", lastName: "User", role: "User", profileImage: null };
  }
};

// Título del sidebar según el tipo de usuario
const getSidebarTitle = (userType: UserType): string => {
  switch (userType) {
    case "admin":
      return "ClinicaPeru Admin";
    case "doctor":
    case "patient":
      return "ClinicaPeru";
    default:
      return "ClinicaPeru";
  }
};

const Sidebar = ({ sidebarOpen, setSidebarOpen, userType, userInfo }: SidebarProps) => {
  const navigation = getNavigationConfig(userType);
  const defaultUserInfo = getDefaultUserInfo(userType);
  const currentUserInfo = userInfo || defaultUserInfo;
  const sidebarTitle = getSidebarTitle(userType);

  return (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-background border-border border-r shadow-lg transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center justify-center border-b border-border mx-4">
          <div className="flex items-center">
            <Stethoscope className="h-8 w-8 text-primary" />
            <span className="ml-2 text-xl font-bold text-foreground">
              {sidebarTitle}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {navigation.map((item) => (
            <SidebarItem
              key={item.name}
              href={item.href}
              icon={item.icon}
              name={item.name}
              onClick={() => setSidebarOpen(false)}
            />
          ))}
        </nav>

        {/* User Info */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">{currentUserInfo.firstName + " " + currentUserInfo.lastName}</p>
              <p className="text-xs text-gray-500">{currentUserInfo.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
