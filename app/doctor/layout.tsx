"use client";
import AppLayout from "@/components/ui/AppLayout";
import RoleGuard from "@/components/auth/RoleGuard";
import { useAuth } from "@/hooks/useAuth";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const {firstName, lastName, role, profileImage} = user || {};
  return (
    <RoleGuard allowedRole="DOCTOR">
      <AppLayout userType="doctor" title="Doctor Dashboard" userInfo={{ firstName, lastName, role, profileImage }}>
        {children}
      </AppLayout>
    </RoleGuard>
  );
}
