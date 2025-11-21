"use client";

import { Button } from "@/components/ui/button";
import { CalendarDateRangePicker } from "@/components/reports/DateRangePicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download } from "lucide-react";
import { RevenueChart } from "@/components/reports/RevenueChart";
import { AppointmentStats } from "@/components/reports/AppointmentStats";
import { RecentActivity } from "@/components/reports/RecentActivity";
import { TopDoctors } from "@/components/reports/TopDoctors";
import { KPIGrid } from "@/components/reports/KPIGrid";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { OperationalAnalytics } from "@/components/reports/OperationalAnalytics";
import { FinancialAnalytics } from "@/components/reports/FinancialAnalytics";
import { MedicalAnalytics } from "@/components/reports/MedicalAnalytics";

export default function ReportsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">
          Reportes y Estadísticas
        </h2>
        <div className="flex items-center space-x-2">
          <CalendarDateRangePicker />
          <Button>
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      <ReportFilters />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Resumen General</TabsTrigger>
          <TabsTrigger value="financial">Financiero</TabsTrigger>
          <TabsTrigger value="medical">Médico</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <KPIGrid />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <RevenueChart />
            <AppointmentStats />
          </div>

          <OperationalAnalytics />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <RecentActivity />
            <TopDoctors />
          </div>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <FinancialAnalytics />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <RevenueChart />
            <div className="col-span-3">
              {/* Placeholder for another financial widget if needed */}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="medical" className="space-y-4">
          <MedicalAnalytics />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <TopDoctors />
            <AppointmentStats />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
