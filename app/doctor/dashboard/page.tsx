"use client";

import React from "react";
import { motion } from "framer-motion";
import { DashboardHeader } from "@/components/doctor/dashboard/DashboardHeader";
import { StatsGrid } from "@/components/doctor/dashboard/StatsGrid";
import { AppointmentsList } from "@/components/doctor/dashboard/AppointmentsList";
import { RecentPatients } from "@/components/doctor/dashboard/RecentPatients";
import {
  useDoctorDashboardStats,
  useTodayAppointments,
  useRecentPatients,
} from "@/hooks/useDoctorDashboard";
import { useAuthStore } from "@/store/authStore";
import { Skeleton } from "@/components/ui/skeleton";

export default function DoctorDashboardPage() {
  const { user } = useAuthStore();
  const { data: stats, isLoading: statsLoading } = useDoctorDashboardStats();
  const { data: appointments, isLoading: appointmentsLoading } =
    useTodayAppointments();
  const { data: patients, isLoading: patientsLoading } = useRecentPatients();

  // Loading state
  if (statsLoading || appointmentsLoading || patientsLoading) {
    return (
      <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50 p-6">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-20 w-full mb-8" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Skeleton className="h-96 col-span-2" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  // Error state - fallback to empty data
  const safeStats = stats || {
    appointmentsToday: 0,
    pendingReports: 0,
    totalPatients: 0,
    rating: 0,
  };
  const safeAppointments = appointments || [];
  const safePatients = patients || [];

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        {user && <DashboardHeader user={user} />}

        <StatsGrid stats={safeStats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <AppointmentsList appointments={safeAppointments} />
          <RecentPatients patients={safePatients} />
        </div>
      </motion.div>
    </div>
  );
}
