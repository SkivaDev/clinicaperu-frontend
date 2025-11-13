"use client";
import AppLayout from "@/components/ui/AppLayout";
import { useAuth } from "@/hooks/useAuth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const {firstName, lastName, role, profileImage} = user || {};

  return (
    <AppLayout userType="admin" title="Admin Dashboard" userInfo={{ firstName, lastName, role, profileImage }}>
      {children}
    </AppLayout>
  );
}
