"use client";

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Search, 
  Filter, 
  X,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  Building2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DoctorCard } from '@/components/patient/DoctorCard';
import { usePublicDoctors } from '@/hooks/public/usePublicDoctors';
import { usePublicSpecialties } from '@/hooks/public/usePublicSpecialties';
import { usePublicClinics } from '@/hooks/public/usePublicClinics';
import { useDebounce } from '@/hooks/useDebounce';

const ITEMS_PER_PAGE = 10;

function SearchDoctorsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Estados de filtros
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get('specialtyId') || '');
  const [selectedClinic, setSelectedClinic] = useState(searchParams.get('clinicId') || '');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Aplicar debounce al campo de búsqueda (500ms)
  const debouncedSearchText = useDebounce(searchText, 500);

  // Fetch data con paginación server-side
  const { doctors, meta, isLoading: loadingDoctors, isError: errorDoctors } = usePublicDoctors({
    search: debouncedSearchText || undefined,
    specialtyId: selectedSpecialty || undefined,
    clinicId: selectedClinic || undefined,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
  });
  const { specialties, isLoading: loadingSpecialties } = usePublicSpecialties();
  const { clinics, isLoading: loadingClinics } = usePublicClinics();

  // Sincronizar con URL params (usando el valor con debounce)
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearchText) params.set('search', debouncedSearchText);
    if (selectedSpecialty) params.set('specialtyId', selectedSpecialty);
    if (selectedClinic) params.set('clinicId', selectedClinic);
    if (currentPage > 1) params.set('page', currentPage.toString());
    
    const newUrl = params.toString() ? `/patient/search-doctors?${params.toString()}` : '/patient/search-doctors';
    router.replace(newUrl, { scroll: false });
  }, [debouncedSearchText, selectedSpecialty, selectedClinic, currentPage, router]);

  // Los doctores ya vienen filtrados y paginados del servidor
  // No necesitamos filtrado client-side
  const totalPages = meta?.totalPages || 1;
  const totalDoctors = meta?.total || 0;

  // Reset página cuando cambian filtros (usando el valor con debounce)
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchText, selectedSpecialty, selectedClinic]);

  // Handlers
  const handleSearch = () => {
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchText('');
    setSelectedSpecialty('');
    setSelectedClinic('');
    setCurrentPage(1);
  };

  // Mostrar filtros activos basado en el valor inmediato (no el debounced) para mejor UX
  const hasActiveFilters = searchText || selectedSpecialty || selectedClinic;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loadingDoctors || loadingSpecialties || loadingClinics) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando doctores...</p>
        </div>
      </div>
    );
  }

  if (errorDoctors) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-error mx-auto mb-4" />
          <p className="text-error font-semibold">Error al cargar los doctores</p>
          <p className="text-muted-foreground mt-2">Por favor, intenta de nuevo más tarde</p>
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
            Buscar Doctores
          </h1>
          <p className="text-muted-foreground mt-1">
            Encuentra al especialista ideal para tu consulta
          </p>
        </div>
        <Button
          variant={showFilters ? "default" : "outline"}
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          <Filter className="w-4 h-4" />
          Filtros
        </Button>
      </div>

      {/* Barra de búsqueda rápida */}
      <Card className="border-l-4 border-l-primary animate-slide-up">
        <CardContent className="p-6">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre del doctor..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 h-12"
              />
            </div>
            <Button onClick={handleSearch} size="lg" className="gap-2 text-white">
              <Search className="w-4 h-4" />
              Buscar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filtros avanzados */}
      {showFilters && (
        <Card className="border-l-4 border-l-info animate-slide-down">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-info" />
                Filtros Avanzados
              </CardTitle>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Limpiar filtros
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Filtro por especialidad */}
              <div className="space-y-2">
                <Label htmlFor="specialty" className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-info" />
                  Especialidad
                </Label>
                <select
                  id="specialty"
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Todas las especialidades</option>
                  {specialties?.map((specialty) => (
                    <option key={specialty.id} value={specialty.id}>
                      {specialty.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por clínica */}
              <div className="space-y-2">
                <Label htmlFor="clinic" className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-info" />
                  Clínica
                </Label>
                <select
                  id="clinic"
                  value={selectedClinic}
                  onChange={(e) => setSelectedClinic(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Todas las clínicas</option>
                  {clinics?.map((clinic) => (
                    <option key={clinic.id} value={clinic.id}>
                      {clinic.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Resumen de filtros activos */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <span className="text-sm text-muted-foreground">Filtros activos:</span>
                {searchText && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
                    Búsqueda: &ldquo;{searchText}&rdquo;
                    <button onClick={() => setSearchText('')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedSpecialty && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-info/10 text-info rounded-full text-xs">
                    {specialties?.find(s => s.id === selectedSpecialty)?.name}
                    <button onClick={() => setSelectedSpecialty('')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedClinic && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-success/10 text-success rounded-full text-xs">
                    {clinics?.find(c => c.id === selectedClinic)?.name}
                    <button onClick={() => setSelectedClinic('')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Resultados */}
      <div className="space-y-4">
        {/* Header de resultados */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {totalDoctors > 0 ? (
              <>
                Mostrando <span className="font-semibold text-card-foreground">{doctors.length}</span> de{' '}
                <span className="font-semibold text-card-foreground">{totalDoctors}</span> doctores
              </>
            ) : (
              'No se encontraron doctores'
            )}
          </p>
          {totalPages > 1 && (
            <p className="text-sm text-muted-foreground">
              Página {currentPage} de {totalPages}
            </p>
          )}
        </div>

        {/* Grid de doctores */}
        {doctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor, index) => (
              <div
                key={doctor.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <DoctorCard doctor={doctor} />
              </div>
            ))}
          </div>
        ) : (
          <Card className="border-l-4 border-l-warning">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">
                No se encontraron doctores
              </h3>
              <p className="text-muted-foreground text-center mb-4">
                {hasActiveFilters
                  ? 'Intenta ajustar los filtros de búsqueda para encontrar más resultados.'
                  : 'No hay doctores disponibles en este momento.'}
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={handleClearFilters}>
                  Limpiar filtros
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </Button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    // Mostrar solo páginas cercanas a la actual
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <Button
                          key={page}
                          variant={page === currentPage ? 'default' : 'outline'}
                          onClick={() => handlePageChange(page)}
                          className="w-10 h-10 p-0"
                        >
                          {page}
                        </Button>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="text-muted-foreground">...</span>;
                    }
                    return null;
                  })}
                </div>

                <Button
                  variant="outline"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="gap-2"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function SearchDoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-96">
          <div className="text-center animate-fade-in">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando doctores...</p>
          </div>
        </div>
      }
    >
      <SearchDoctorsPageContent />
    </Suspense>
  );
}
