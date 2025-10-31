"use client";
import AppLayout from "@/components/ui/AppLayout";
import { useAuth } from "@/hooks/useAuth";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const { user } = useAuth();
  const {firstName, lastName, role, profileImage} = user || {};

  return (
    <AppLayout userType="patient" title="Patient Dashboard" userInfo={{ firstName, lastName, role, profileImage }}>
      {children}
    </AppLayout>
  );
}
