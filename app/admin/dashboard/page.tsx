'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCog,
  Calendar,
  Building2,
  Stethoscope,
  ClipboardList,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from 'lucide-react';
import { useDoctors } from '@/hooks/useDoctors';
import { useClinics } from '@/hooks/useClinics';
import { useSpecialties } from '@/hooks/useSpecialties';
import { useAppointments } from '@/hooks/useAppointments';
import { useUsers } from '@/hooks/useUsers';

export default function AdminDashboard() {
  // Fetch data using custom hooks
  const { doctors, isLoading: loadingDoctors } = useDoctors();
  const { clinics, isLoading: loadingClinics } = useClinics();
  const { specialties, isLoading: loadingSpecialties } = useSpecialties();
  const { appointments, isLoading: loadingAppointments } = useAppointments();
  const { users, isLoading: loadingUsers } = useUsers();

  // Loading state
  const isLoading = loadingDoctors || loadingClinics || loadingSpecialties || loadingAppointments || loadingUsers;

  // Calculate statistics
  const stats = React.useMemo(() => {
    if (isLoading) return null;

    // Total counts
    const totalDoctors = doctors?.length || 0;
    const activeDoctors = doctors?.filter(d => d.isActive).length || 0;
    const totalClinics = clinics?.length || 0;
    const activeClinics = clinics?.filter(c => c.isActive).length || 0;
    const totalPatients = Array.isArray(users)
      ? users.filter(u => u.role === 'PATIENT').length
      : 0;
    const totalSpecialties = Array.isArray(specialties)
      ? specialties.filter(s => s.isActive).length
      : 0;

    // Appointment statistics
    const totalAppointments = appointments?.length || 0;
    const pendingAppointments = appointments?.filter(a => a.status === 'PENDING').length || 0;
    const confirmedAppointments = appointments?.filter(a => a.status === 'CONFIRMED').length || 0;
    const attendedAppointments = appointments?.filter(a => a.status === 'ATTENDED').length || 0;
    const cancelledAppointments = appointments?.filter(a => a.status === 'CANCELLED').length || 0;
    const noShowAppointments = appointments?.filter(a => a.status === 'NO_SHOW').length || 0;

    // Today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = Array.isArray(appointments)
  ? appointments.filter(a => {
      if (!a?.slot?.startAt) return false;          // ← guarda
      const appointmentDate = new Date(a.slot.startAt);
      return appointmentDate >= today && appointmentDate < tomorrow;
    }).length
  : 0;

    // Revenue calculation (only attended appointments)
    const totalRevenue = appointments
      ?.filter(a => a.status === 'ATTENDED')
      .reduce((sum, a) => sum + (a.doctor.consultationPrice || 0), 0) || 0;

    // Average rating
    const doctorsWithRating = doctors?.filter(d => d.rating > 0) || [];
    const averageRating = doctorsWithRating.length > 0
      ? doctorsWithRating.reduce((sum, d) => sum + d.rating, 0) / doctorsWithRating.length
      : 0;

    // Last month comparison (mock data for trend)
    const lastMonthAppointments = Math.floor(totalAppointments * 0.85);
    const appointmentsTrend = ((totalAppointments - lastMonthAppointments) / lastMonthAppointments * 100).toFixed(1);

    const lastMonthRevenue = totalRevenue * 0.9;
    const revenueTrend = ((totalRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1);

    return {
      totalDoctors,
      activeDoctors,
      totalClinics,
      activeClinics,
      totalPatients,
      totalSpecialties,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      attendedAppointments,
      cancelledAppointments,
      noShowAppointments,
      todayAppointments,
      totalRevenue,
      averageRating,
      appointmentsTrend: parseFloat(appointmentsTrend),
      revenueTrend: parseFloat(revenueTrend),
    };
  }, [doctors, clinics, specialties, appointments, users, isLoading]);

  // Top doctors by rating
  const topDoctors = React.useMemo(() => {
    if (!doctors) return [];
    return [...doctors]
      .filter(d => d.rating > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5);
  }, [doctors]);

  // Recent appointments
  const recentAppointments = React.useMemo(() => {
    if (!appointments) return [];
    return [...appointments]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [appointments]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      PENDING: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
      CONFIRMED: { label: 'Confirmada', color: 'bg-blue-100 text-blue-800' },
      ATTENDED: { label: 'Atendida', color: 'bg-green-100 text-green-800' },
      CANCELLED: { label: 'Cancelada', color: 'bg-red-100 text-red-800' },
      NO_SHOW: { label: 'No asistió', color: 'bg-gray-100 text-gray-800' },
    };
    return badges[status as keyof typeof badges] || badges.PENDING;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-background text-foreground">
  
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Administrativo</h1>
          <p className="text-muted-foreground mt-1">Resumen general del sistema de gestión médica</p>
        </div>
        <div className="text-sm text-muted-foreground">
          Última actualización: {new Date().toLocaleTimeString('es-PE')}
        </div>
      </div>
  
      {/* Primary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card rounded-lg shadow-lg p-6 border-l-4 border-info">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Citas Totales</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.totalAppointments || 0}</p>
              <div className="flex items-center mt-2">
                {stats && stats.appointmentsTrend >= 0 ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-success mr-1" />
                    <span className="text-sm font-medium text-success">+{stats.appointmentsTrend}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 text-error mr-1" />
                    <span className="text-sm font-medium text-error">{stats?.appointmentsTrend}%</span>
                  </>
                )}
                <span className="text-xs text-muted-foreground ml-2">vs mes anterior</span>
              </div>
            </div>
            <div className="p-3 bg-info/10 rounded-lg">
              <Calendar className="w-8 h-8 text-info" />
            </div>
          </div>
        </div>
  
        <div className="bg-card rounded-lg shadow-lg p-6 border-l-4 border-success">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Citas Hoy</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.todayAppointments || 0}</p>
              <div className="flex items-center mt-2">
                <Clock className="w-4 h-4 text-muted-foreground mr-1" />
                <span className="text-xs text-muted-foreground">En curso y programadas</span>
              </div>
            </div>
            <div className="p-3 bg-success/10 rounded-lg">
              <Activity className="w-8 h-8 text-success" />
            </div>
          </div>
        </div>
  
        <div className="bg-card rounded-lg shadow-lg p-6 border-l-4 border-primary">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Ingresos Totales</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{formatPrice(stats?.totalRevenue || 0)}</p>
              <div className="flex items-center mt-2">
                {stats && stats.revenueTrend >= 0 ? (
                  <>
                    <ArrowUpRight className="w-4 h-4 text-success mr-1" />
                    <span className="text-sm font-medium text-success">+{stats.revenueTrend}%</span>
                  </>
                ) : (
                  <>
                    <ArrowDownRight className="w-4 h-4 text-error mr-1" />
                    <span className="text-sm font-medium text-error">{stats?.revenueTrend}%</span>
                  </>
                )}
                <span className="text-xs text-muted-foreground ml-2">vs mes anterior</span>
              </div>
            </div>
            <div className="p-3 bg-primary/10 rounded-lg">
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </div>
        </div>
  
        <div className="bg-card rounded-lg shadow-lg p-6 border-l-4 border-secondary">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Doctores Activos</p>
              <p className="text-3xl font-bold text-card-foreground mt-2">{stats?.activeDoctors || 0}</p>
              <div className="flex items-center mt-2">
                <span className="text-xs text-muted-foreground">de {stats?.totalDoctors || 0} totales</span>
              </div>
            </div>
            <div className="p-3 bg-secondary rounded-lg">
              <UserCog className="w-8 h-8 text-secondary-foreground" />
            </div>
          </div>
        </div>
      </div>
  
      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foreground">Pendientes</p>
              <p className="text-2xl font-bold text-warning mt-1">{stats?.pendingAppointments || 0}</p>
            </div>
            <AlertCircle className="w-6 h-6 text-warning" />
          </div>
        </div>
  
        <div className="glass rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foreground">Confirmadas</p>
              <p className="text-2xl font-bold text-info mt-1">{stats?.confirmedAppointments || 0}</p>
            </div>
            <CheckCircle className="w-6 h-6 text-info" />
          </div>
        </div>
  
        <div className="glass rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foreground">Atendidas</p>
              <p className="text-2xl font-bold text-success mt-1">{stats?.attendedAppointments || 0}</p>
            </div>
            <CheckCircle className="w-6 h-6 text-success" />
          </div>
        </div>
  
        <div className="glass rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-foreground">Canceladas</p>
              <p className="text-2xl font-bold text-error mt-1">{(stats?.cancelledAppointments || 0) + (stats?.noShowAppointments || 0)}</p>
            </div>
            <XCircle className="w-6 h-6 text-error" />
          </div>
        </div>
      </div>
  
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-card rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold text-card-foreground mb-4 flex items-center">
            <Plus className="w-5 h-5 mr-2 text-info" />
            Acciones Rápidas
          </h2>
          <div className="space-y-3">
            <Link href="/admin/appointments/new" className="flex items-center justify-between p-3 bg-info/10 hover:bg-info/20 rounded-lg transition-colors group">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 text-info mr-3" />
                <span className="font-medium text-card-foreground">Nueva Cita</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-info opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
  
            <Link href="/admin/doctors/new" className="flex items-center justify-between p-3 bg-success/10 hover:bg-success/20 rounded-lg transition-colors group">
              <div className="flex items-center">
                <UserCog className="w-5 h-5 text-success mr-3" />
                <span className="font-medium text-card-foreground">Nuevo Doctor</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-success opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
  
            <Link href="/admin/clinics/new" className="flex items-center justify-between p-3 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors group">
              <div className="flex items-center">
                <Building2 className="w-5 h-5 text-primary mr-3" />
                <span className="font-medium text-card-foreground">Nueva Clínica</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
  
            <Link href="/admin/specialties/new" className="flex items-center justify-between p-3 bg-warning/10 hover:bg-warning/20 rounded-lg transition-colors group">
              <div className="flex items-center">
                <Stethoscope className="w-5 h-5 text-warning mr-3" />
                <span className="font-medium text-card-foreground">Nueva Especialidad</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-warning opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </div>
        </div>
  
        {/* System Overview */}
        <div className="bg-card rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold text-card-foreground mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-info" />
            Resumen del Sistema
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center">
                <Building2 className="w-5 h-5 text-muted-foreground mr-3" />
                <span className="text-sm font-medium text-card-foreground">Clínicas</span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-card-foreground">{stats?.activeClinics}</p>
                <p className="text-xs text-muted-foreground">activas</p>
              </div>
            </div>
  
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center">
                <Stethoscope className="w-5 h-5 text-muted-foreground mr-3" />
                <span className="text-sm font-medium text-card-foreground">Especialidades</span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-card-foreground">{stats?.totalSpecialties}</p>
                <p className="text-xs text-muted-foreground">disponibles</p>
              </div>
            </div>
  
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center">
                <Users className="w-5 h-5 text-muted-foreground mr-3" />
                <span className="text-sm font-medium text-card-foreground">Pacientes</span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-card-foreground">{stats?.totalPatients}</p>
                <p className="text-xs text-muted-foreground">registrados</p>
              </div>
            </div>
  
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Activity className="w-5 h-5 text-muted-foreground mr-3" />
                <span className="text-sm font-medium text-card-foreground">Rating Promedio</span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-card-foreground">{stats?.averageRating.toFixed(1)} ⭐</p>
                <p className="text-xs text-muted-foreground">de doctores</p>
              </div>
            </div>
          </div>
        </div>
  
        {/* Top Doctors */}
        <div className="bg-card rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-card-foreground flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-info" />
              Top Doctores
            </h2>
            <Link href="/admin/doctors" className="text-sm text-info hover:text-info/80 font-medium">
              Ver todos
            </Link>
          </div>
          <div className="space-y-3">
            {topDoctors.length > 0 ? (
              topDoctors.map((doctor, index) => (
                <Link
                  key={doctor.id}
                  href={`/admin/doctors/${doctor.id}`}
                  className="flex items-center justify-between p-3 bg-muted hover:bg-muted/80 rounded-lg transition-colors"
                >
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="flex-shrink-0 w-8 h-8 bg-info/10 rounded-full flex items-center justify-center mr-3">
                      <span className="text-sm font-bold text-info">#{index + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground truncate">
                        Dr. {doctor.user?.firstName} {doctor.user?.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {doctor.specialty?.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center ml-2">
                    <span className="text-sm font-bold text-warning">{doctor.rating.toFixed(1)}</span>
                    <span className="text-warning ml-1">⭐</span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">No hay doctores disponibles</p>
            )}
          </div>
        </div>
      </div>
  
      {/* Recent Appointments */}
      <div className="bg-card rounded-lg shadow-lg">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-card-foreground flex items-center">
            <ClipboardList className="w-5 h-5 mr-2 text-info" />
            Citas Recientes
          </h2>
          <Link href="/admin/appointments" className="text-sm text-info hover:text-info/80 font-medium flex items-center">
            Ver todas
            <ArrowUpRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Paciente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Fecha y Hora
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Precio
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {recentAppointments.length > 0 ? (
                recentAppointments.map((appointment) => {
                  const statusBadge = getStatusBadge(appointment.status);
                  return (
                    <tr key={appointment.id} className="hover:bg-muted/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-card-foreground">
                          {appointment.user?.firstName} {appointment.user?.lastName}
                        </div>
                        <div className="text-xs text-muted-foreground">{appointment.user?.dni}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-card-foreground">
                          Dr. {appointment.doctor?.user?.firstName} {appointment.doctor?.user?.lastName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {appointment.doctor?.specialty?.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-card-foreground">
                          {/* {formatDate(appointment.slot?.startAt || '')} */}
                          xd
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusBadge.color}`}
                        >
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground">
                        {formatPrice(appointment.doctor?.consultationPrice || 0)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No hay citas recientes
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}