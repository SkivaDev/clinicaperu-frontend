'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';
import { ProfileForm } from '@/components/settings/ProfileForm';
import { ChangePasswordForm } from '@/components/settings/ChangePasswordForm';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Lock, Settings as SettingsIcon, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Página de configuración para doctores
 * Incluye tabs: Perfil, Seguridad, Preferencias
 * Reutiliza los mismos componentes que patient/settings
 */
export default function DoctorSettingsPage() {
  const { profile, isLoading, isError, refetch } = useProfile();
  const [activeTab, setActiveTab] = useState('profile');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="border-l-4 border-l-error max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12 px-6">
            <div className="rounded-full bg-error/10 p-6 mb-4">
              <AlertCircle className="w-12 h-12 text-error" />
            </div>
            
            <h3 className="text-xl font-semibold text-card-foreground mb-2 text-center">
              Error al cargar la configuración
            </h3>
            
            <p className="text-muted-foreground text-center mb-6">
              No pudimos cargar tu información. Por favor, intenta de nuevo.
            </p>
            
            <Button onClick={() => refetch()} variant="outline" className="gap-2">
              <AlertCircle className="w-4 h-4" />
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-slide-down">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-info bg-clip-text text-transparent">
          Configuración
        </h1>
        <p className="text-muted-foreground mt-1">
          Administra tu perfil profesional y preferencias
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="profile" className="gap-2">
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Perfil</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Lock className="w-4 h-4" />
            <span className="hidden sm:inline">Seguridad</span>
          </TabsTrigger>
          <TabsTrigger value="preferences" className="gap-2">
            <SettingsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Preferencias</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab: Perfil */}
        <TabsContent value="profile" className="space-y-6 animate-fade-in">
          <ProfileForm 
            profile={profile} 
            onSuccess={() => refetch()} 
          />
        </TabsContent>

        {/* Tab: Seguridad */}
        <TabsContent value="security" className="space-y-6 animate-fade-in">
          <ChangePasswordForm />
        </TabsContent>

        {/* Tab: Preferencias */}
        <TabsContent value="preferences" className="space-y-6 animate-fade-in">
          <Card>
            <CardContent className="p-12 text-center">
              <SettingsIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">
                Próximamente
              </h3>
              <p className="text-muted-foreground">
                Las preferencias de usuario estarán disponibles pronto.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
