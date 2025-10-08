import AppLayout from "@/components/ui/AppLayout";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppLayout userType="patient" title="Patient Dashboard">
      {children}
    </AppLayout>
  );
}
