"use client";
import React, { ReactNode } from "react";
import {
  LayoutDashboard,
  Stethoscope,
  Calendar,
  Users,
  FileText,
  Settings,
  User,
} from "lucide-react";
import SidebarItem from "./SidebarItem";

type NavItem = {
  name: string;
  href: string;
  icon: ReactNode;
};

const navigation: NavItem[] = [
  {
    name: "Dashboard",
    href: "/doctor/dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    name: "Appointments",
    href: "/doctor/appointments",
    icon: <Calendar className="h-5 w-5" />,
  },
  {
    name: "Patients",
    href: "/doctor/patients",
    icon: <Users className="h-5 w-5" />,
  },
  {
    name: "Medical Records",
    href: "/doctor/records",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    name: "Profile",
    href: "/doctor/profile",
    icon: <User className="h-5 w-5" />,
  },
  {
    name: "Settings",
    href: "/doctor/settings",
    icon: <Settings className="h-5 w-5" />,
  },
];

const Sidebar = ({
  sidebarOpen,
  setSidebarOpen,
}: {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}) => {
  return (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-lg transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-center border-b border-gray-200 px-4">
          <div className="flex items-center">
            <Stethoscope className="h-8 w-8 text-indigo-600" />
            <span className="ml-2 text-xl font-bold text-gray-800">
              ClinicaPeru
            </span>
          </div>
        </div>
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
        {/* Usuario */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <User className="h-5 w-5 text-indigo-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">Dr. John Doe</p>
              <p className="text-xs text-gray-500">Cardiologist</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
