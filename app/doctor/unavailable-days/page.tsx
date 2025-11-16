"use client";

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUnavailability } from '@/hooks/useUnavailability';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Calendar, Trash2, AlertCircle } from 'lucide-react';
import { AddUnavailabilityModal } from '@/components/doctor/AddUnavailabilityModal';
import { UnavailabilityFormData } from '@/lib/validations/schedule';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
// import { DoctorUnavailability } from '@/types/unavailability';

export default function DoctorUnavailableDaysPage() {
  const { user } = useAuth();
  const doctorId = user?.id; // Usamos el user ID que luego se mapea al doctor

  const [addModalOpen, setAddModalOpen] = useState(false);

  const {
    unavailabilityPeriods,
    isLoading,
    isError,
    createUnavailability,
    isCreating,
    deleteUnavailability,
    isDeleting,
  } = useUnavailability(doctorId);

  const handleCreate = (data: UnavailabilityFormData) => {
    createUnavailability(data, {
      onSuccess: () => {
        setAddModalOpen(false);
      },
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este período? Esta acción no se puede deshacer.')) {
      deleteUnavailability(id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando períodos...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar los períodos</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-background text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between animate-slide-down">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
            Días No Disponibles
          </h1>
          <p className="text-muted-foreground mt-1">
            Marca fechas específicas donde no estarás disponible para citas
          </p>
        </div>
        <Button onClick={() => setAddModalOpen(true)} className="gap-2 text-white">
          <Plus className="w-4 h-4" />
          Marcar día(s) no disponible(s)
        </Button>
      </div>

      {/* Lista de períodos */}
      <div className="space-y-4">
        {unavailabilityPeriods.length === 0 ? (
          <Card className="border-l-4 border-l-success">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="w-16 h-16 text-success mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">
                No tienes períodos bloqueados
              </h3>
              <p className="text-muted-foreground text-center">
                Estás disponible para recibir citas en todos los días
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unavailabilityPeriods.map((period, index) => (
              <Card
                key={period.id}
                className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-warning animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-start justify-between">
                    <Calendar className="w-5 h-5 text-warning flex-shrink-0" />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(period.id)}
                      disabled={isDeleting}
                      className="h-8 w-8 p-0 text-error hover:bg-error/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Desde:</p>
                      <p className="text-sm font-semibold text-card-foreground">
                        {format(new Date(period.startAt), 'PPP', { locale: es })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Hasta:</p>
                      <p className="text-sm font-semibold text-card-foreground">
                        {format(new Date(period.endAt), 'PPP', { locale: es })}
                      </p>
                    </div>
                  </div>

                  {period.reason && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground mb-1">Motivo:</p>
                      <p className="text-sm text-card-foreground line-clamp-2">
                        {period.reason}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AddUnavailabilityModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        onSubmit={handleCreate}
        isLoading={isCreating}
      />
    </div>
  );
}
