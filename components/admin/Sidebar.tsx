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
    href: "/admin/dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    name: "Specialties",
    href: "/admin/specialties",
    icon: <BriefcaseMedical className="h-5 w-5" />,
  },
  {
    name: "Clinics",
    href: "/admin/clinics",
    icon: <Building2 className="h-5 w-5" />,
  },
  {
    name: "Doctors",
    href: "/admin/doctors",
    icon: <Users className="h-5 w-5" />,
  },
  {
    name: "Reports",
    href: "/admin/reports",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    name: "Settings",
    href: "/admin/settings",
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
        {/* Header */}
        <div className="flex h-16 items-center justify-center border-b border-gray-200 px-4">
          <div className="flex items-center">
            <Stethoscope className="h-8 w-8 text-indigo-600" />
            <span className="ml-2 text-xl font-bold text-gray-800">
              ClinicaPeru Admin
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

        {/* Usuario Admin */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <User className="h-5 w-5 text-indigo-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700">Admin User</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
