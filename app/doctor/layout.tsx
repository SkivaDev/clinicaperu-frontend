"use client";
import AppLayout from "@/components/ui/AppLayout";
import { useAuth } from "@/hooks/useAuth";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const {firstName, lastName, role, profileImage} = user || {};
  return (
    <AppLayout userType="doctor" title="Doctor Dashboard" userInfo={{ firstName, lastName, role, profileImage }}>
      {children}
    </AppLayout>
  );
}
