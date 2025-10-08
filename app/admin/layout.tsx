import AppLayout from "@/components/ui/AppLayout";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppLayout userType="admin" title="Admin Dashboard">
      {children}
    </AppLayout>
  );
}
