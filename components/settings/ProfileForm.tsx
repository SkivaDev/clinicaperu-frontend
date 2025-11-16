'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateProfileSchema, UpdateProfileFormData } from '@/lib/validations/profile';
import { UserProfile, DoctorProfile } from '@/types/profile';
import { useUpdateProfile } from '@/hooks/useUpdateProfile';
import { ImageUploadPreview } from './ImageUploadPreview';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, User, Mail, Phone, Calendar, IdCard, Stethoscope, Building2, Award } from 'lucide-react';
import { getCdnUrl } from '@/lib/cdn';

interface ProfileFormProps {
  profile: UserProfile | DoctorProfile;
  onSuccess?: () => void;
}

/**
 * Formulario reutilizable para actualizar perfil
 * Funciona tanto para Patient como para Doctor
 */
export function ProfileForm({ profile, onSuccess }: ProfileFormProps) {
  const [profileImageKey, setProfileImageKey] = useState<string | null>(null);
  const { updateProfile, isUpdating } = useUpdateProfile();
  const userImageUrl = getCdnUrl(profile?.profileImage ?? '');
  const isDoctor = profile.role === 'DOCTOR';
  const doctorProfile = isDoctor ? (profile as DoctorProfile) : null;

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone || '',
    },
  });

  useEffect(() => {
    reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone || '',
    });
  }, [profile, reset]);

  const onSubmit = async (data: UpdateProfileFormData) => {
    // Preparar payload
    const payload: UpdateProfileFormData = {};
    
    if (data.firstName !== profile.firstName) payload.firstName = data.firstName;
    if (data.lastName !== profile.lastName) payload.lastName = data.lastName;
    if (data.email !== profile.email) payload.email = data.email;
    if (data.phone !== profile.phone) payload.phone = data.phone || undefined;
    if (profileImageKey) payload.profileImageKey = profileImageKey;

    // Solo enviar si hay cambios
    if (Object.keys(payload).length === 0) {
      return;
    }

    updateProfile(payload, {
      onSuccess: () => {
        setProfileImageKey(null);
        if (onSuccess) onSuccess();
      },
    });
  };

  const hasChanges = isDirty || profileImageKey !== null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Foto de perfil */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Foto de Perfil
          </CardTitle>
          <CardDescription>
            Actualiza tu foto de perfil. Se subirá directamente a AWS S3.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ImageUploadPreview
            defaultValue={userImageUrl}
            onChange={setProfileImageKey}
            disabled={isUpdating}
          />
        </CardContent>
      </Card>

      {/* Información personal */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Información Personal
          </CardTitle>
          <CardDescription>
            Actualiza tu información básica
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Nombre */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">Nombre</Label>
              <Input
                id="firstName"
                {...register('firstName')}
                disabled={isUpdating}
                className={errors.firstName ? 'border-error' : ''}
              />
              {errors.firstName && (
                <p className="text-sm text-error">{errors.firstName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">Apellido</Label>
              <Input
                id="lastName"
                {...register('lastName')}
                disabled={isUpdating}
                className={errors.lastName ? 'border-error' : ''}
              />
              {errors.lastName && (
                <p className="text-sm text-error">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-info" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              disabled={isUpdating}
              className={errors.email ? 'border-error' : ''}
            />
            {errors.email && (
              <p className="text-sm text-error">{errors.email.message}</p>
            )}
          </div>

          {/* Teléfono */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-info" />
              Teléfono
            </Label>
            <Input
              id="phone"
              {...register('phone')}
              placeholder="999999999"
              disabled={isUpdating}
              className={errors.phone ? 'border-error' : ''}
            />
            {errors.phone && (
              <p className="text-sm text-error">{errors.phone.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Información de solo lectura */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IdCard className="w-5 h-5 text-muted-foreground" />
            Información de Solo Lectura
          </CardTitle>
          <CardDescription>
            Esta información no puede ser modificada
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* DNI */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <IdCard className="w-4 h-4" />
                DNI
              </Label>
              <Input value={profile.dni} disabled className="bg-muted" />
            </div>

            {/* Fecha de nacimiento */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                Fecha de Nacimiento
              </Label>
              <Input
                value={new Date(profile.dayOfBirth).toLocaleDateString('es-PE')}
                disabled
                className="bg-muted"
              />
            </div>
          </div>

          {/* Información específica de Doctor */}
          {isDoctor && doctorProfile && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Award className="w-4 h-4" />
                  CMP
                </Label>
                <Input value={doctorProfile.doctor.cmp} disabled className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Stethoscope className="w-4 h-4" />
                  Especialidad
                </Label>
                <Input value={doctorProfile.doctor.specialty.name} disabled className="bg-muted" />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  Clínica
                </Label>
                <Input value={doctorProfile.doctor.clinic.name} disabled className="bg-muted" />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Botón de guardar */}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={!hasChanges || isUpdating}
          className="gap-2 text-white"
          size="lg"
        >
          {isUpdating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Guardar Cambios
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
