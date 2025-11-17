"use client";
import AppLayout from "@/components/ui/AppLayout";
import RoleGuard from "@/components/auth/RoleGuard";
import { useAuth } from "@/hooks/useAuth";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const { user } = useAuth();
  const {firstName, lastName, role, profileImage} = user || {};

  return (
    <RoleGuard allowedRole="PATIENT">
      <AppLayout userType="patient" title="Patient Dashboard" userInfo={{ firstName, lastName, role, profileImage }}>
        {children}
      </AppLayout>
    </RoleGuard>
  );
}
