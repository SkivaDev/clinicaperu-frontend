'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  UserCheck, 
  Search, 
  AlertCircle,
  RefreshCw,
  Stethoscope
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { MyDoctorCard } from '@/components/patient/MyDoctorCard';
import { useMyDoctors } from '@/hooks/useMyDoctors';

/**
 * Página de "Mis Doctores" para pacientes
 * Muestra la lista de doctores que han atendido al paciente
 * con estadísticas personalizadas del historial
 */
export default function MyDoctorsPage() {
  const router = useRouter();
  const { doctors, isLoading, isError, refetch } = useMyDoctors();

  // Loading state con skeletons
  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-2"></div>
          <div className="h-4 bg-muted rounded w-96"></div>
        </div>

        {/* Stats Skeleton */}
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse flex items-center gap-4">
              <div className="h-12 w-12 bg-muted rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-muted rounded w-48 mb-2"></div>
                <div className="h-3 bg-muted rounded w-32"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 bg-muted rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-muted rounded w-32 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-24"></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-20 bg-muted rounded"></div>
                  <div className="h-20 bg-muted rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error state con retry
  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="border-l-4 border-l-error max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12 px-6">
            <div className="rounded-full bg-error/10 p-6 mb-4">
              <AlertCircle className="w-12 h-12 text-error" />
            </div>
            
            <h3 className="text-xl font-semibold text-card-foreground mb-2 text-center">
              Error al cargar tus doctores
            </h3>
            
            <p className="text-muted-foreground text-center mb-6">
              No pudimos cargar la información de tus doctores. Por favor, intenta de nuevo.
            </p>
            
            <Button 
              onClick={() => refetch()}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Empty state
  if (doctors.length === 0) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="animate-slide-down">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-success to-info bg-clip-text text-transparent">
            Mis Doctores
          </h1>
          <p className="text-muted-foreground mt-1">
            Doctores que te han atendido anteriormente
          </p>
        </div>

        {/* Empty State */}
        <EmptyState
          icon={UserCheck}
          title="Aún no tienes historial médico"
          description="No has tenido citas confirmadas o atendidas con ningún doctor. Busca un especialista y agenda tu primera consulta."
          actionLabel="Buscar Doctores"
          onAction={() => router.push('/patient/search-doctors')}
          className="animate-fade-in"
        />
      </div>
    );
  }

  // Success state con doctores
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-success to-info bg-clip-text text-transparent">
            Mis Doctores
          </h1>
          <p className="text-muted-foreground mt-1">
            Doctores que te han atendido anteriormente
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push('/patient/search-doctors')}
          className="gap-2"
        >
          <Search className="w-4 h-4" />
          Buscar más doctores
        </Button>
      </div>

      {/* Stats Card */}
      <Card className="border-l-4 border-l-success animate-slide-up">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-success/10 p-4">
              <Stethoscope className="w-8 h-8 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-card-foreground">
                {doctors.length}
              </p>
              <p className="text-sm text-muted-foreground">
                {doctors.length === 1 ? 'Doctor en tu historial' : 'Doctores en tu historial'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((doctor, index) => (
          <div
            key={doctor.doctorId}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <MyDoctorCard doctor={doctor} />
          </div>
        ))}
      </div>

      {/* Info Footer */}
      <Card className="border-l-4 border-l-info animate-fade-in">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-info flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-card-foreground mb-1">
                Continuidad en tu atención médica
              </p>
              <p className="text-sm text-muted-foreground">
                Mantener un seguimiento con los mismos especialistas ayuda a mejorar tu diagnóstico 
                y tratamiento. Puedes volver a agendar con cualquiera de estos doctores fácilmente.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
