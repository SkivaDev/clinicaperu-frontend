"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarDateRangePicker } from "@/components/reports/DateRangePicker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Loader2, FileSpreadsheet, FileText } from "lucide-react";
import { RevenueChart } from "@/components/reports/RevenueChart";
import { AppointmentStats } from "@/components/reports/AppointmentStats";
import { RecentActivity } from "@/components/reports/RecentActivity";
import { TopDoctors } from "@/components/reports/TopDoctors";
import { KPIGrid } from "@/components/reports/KPIGrid";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { OperationalAnalytics } from "@/components/reports/OperationalAnalytics";
import { FinancialAnalytics } from "@/components/reports/FinancialAnalytics";
import { MedicalAnalytics } from "@/components/reports/MedicalAnalytics";
import { ReportFiltersState, AppliedFilters } from "@/types/reports";
import { subMonths, format } from "date-fns";
import { reportsApi } from "@/lib/api/reports";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function ReportsPage() {
  // Initialize default date range (last 30 days)
  const [filterState, setFilterState] = useState<ReportFiltersState>({
    startDate: subMonths(new Date(), 1),
    endDate: new Date(),
    doctorId: undefined,
    specialtyId: undefined,
    appointmentStatus: undefined,
    paymentMethod: undefined,
  });

  // Applied filters (what's actually sent to the API)
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    startDate: format(subMonths(new Date(), 1), "yyyy-MM-dd'T'00:00:00.000'Z'"),
    endDate: format(new Date(), "yyyy-MM-dd'T'23:59:59.999'Z'"),
  });

  // Export state
  const [isExporting, setIsExporting] = useState(false);

  // Handle applying filters
  const handleApplyFilters = () => {
    if (filterState.startDate > filterState.endDate) {
      toast.error("La fecha de inicio debe ser menor a la fecha final");
      return;
    }

    const newAppliedFilters: AppliedFilters = {
      startDate: format(filterState.startDate, "yyyy-MM-dd'T'00:00:00.000'Z'"),
      endDate: format(filterState.endDate, "yyyy-MM-dd'T'23:59:59.999'Z'"),
    };

    if (filterState.doctorId) newAppliedFilters.doctorId = filterState.doctorId;
    if (filterState.specialtyId)
      newAppliedFilters.specialtyId = filterState.specialtyId;
    if (filterState.appointmentStatus)
      newAppliedFilters.status = filterState.appointmentStatus;
    if (filterState.paymentMethod)
      newAppliedFilters.paymentMethod = filterState.paymentMethod;

    setAppliedFilters(newAppliedFilters);
    toast.success("Filtros aplicados correctamente");
  };

  // Handle clearing filters
  const handleClearFilters = () => {
    const defaultState: ReportFiltersState = {
      startDate: subMonths(new Date(), 1),
      endDate: new Date(),
      doctorId: undefined,
      specialtyId: undefined,
      appointmentStatus: undefined,
      paymentMethod: undefined,
    };

    setFilterState(defaultState);
    setAppliedFilters({
      startDate: format(defaultState.startDate, "yyyy-MM-dd'T'00:00:00.000'Z'"),
      endDate: format(defaultState.endDate, "yyyy-MM-dd'T'23:59:59.999'Z'"),
    });
  };

  // Handle export
  const handleExport = async (exportFormat: "csv" | "excel") => {
    setIsExporting(true);

    try {
      const blob = await reportsApi.exportReports({
        ...appliedFilters,
        format: exportFormat,
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const extension = exportFormat === "csv" ? "csv" : "xlsx";
      const fileName = `reportes_${format(
        new Date(),
        "yyyy-MM-dd_HHmm"
      )}.${extension}`;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(
        `Reporte exportado exitosamente como ${extension.toUpperCase()}`
      );
    } catch (error) {
      console.error("Error exporting reports:", error);
      toast.error("Error al exportar el reporte. Por favor intenta de nuevo.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
        <h2 className="text-3xl font-bold tracking-tight">
          Reportes y Estadísticas
        </h2>
        <div className="flex items-center space-x-2">
          <CalendarDateRangePicker
            dateRange={{ from: filterState.startDate, to: filterState.endDate }}
            onDateRangeChange={(range) => {
              if (range?.from && range?.to) {
                setFilterState((prev) => ({
                  ...prev,
                  startDate: range.from!,
                  endDate: range.to!,
                }));
              }
            }}
          />
          <Dialog>
            <DialogTrigger asChild>
              <Button disabled={isExporting}>
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                {isExporting ? "Exportando..." : "Exportar"}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Exportar Reportes</DialogTitle>
                <DialogDescription>
                  Selecciona el formato en el que deseas exportar los reportes
                  con los filtros aplicados.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-3 py-4">
                <Button
                  onClick={() => handleExport("csv")}
                  variant="outline"
                  className="w-full justify-start"
                  disabled={isExporting}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Exportar como CSV
                </Button>
                <Button
                  onClick={() => handleExport("excel")}
                  variant="outline"
                  className="w-full justify-start"
                  disabled={isExporting}
                >
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Exportar como Excel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ReportFilters
        filters={filterState}
        onFiltersChange={setFilterState}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Resumen General</TabsTrigger>
          <TabsTrigger value="financial">Financiero</TabsTrigger>
          <TabsTrigger value="medical">Médico</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <KPIGrid filters={appliedFilters} />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <RevenueChart filters={appliedFilters} />
            <AppointmentStats filters={appliedFilters} />
          </div>

          <OperationalAnalytics filters={appliedFilters} />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <RecentActivity />
            <TopDoctors filters={appliedFilters} />
          </div>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <FinancialAnalytics filters={appliedFilters} />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <RevenueChart filters={appliedFilters} />
            <div className="col-span-3">
              {/* Placeholder for another financial widget if needed */}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="medical" className="space-y-4">
          <MedicalAnalytics filters={appliedFilters} />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <TopDoctors filters={appliedFilters} />
            <AppointmentStats filters={appliedFilters} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
