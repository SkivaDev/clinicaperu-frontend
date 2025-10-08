import AppLayout from "@/components/ui/AppLayout";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppLayout userType="doctor" title="Doctor Dashboard">
      {children}
    </AppLayout>
  );
}
