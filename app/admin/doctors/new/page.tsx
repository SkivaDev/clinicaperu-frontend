'use client';

import React, { Suspense } from 'react';

import Link from 'next/link';
import { 
  ArrowLeft, 
  Save, 
  AlertCircle, 
  CheckCircle, 
  UserCheck,
  Stethoscope,
  Building2,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  GraduationCap,
  User,
  Upload,
  X,
  Camera,
  Eye,
  EyeOff
} from 'lucide-react';
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createDoctorSchema, CreateDoctorPayload } from "@/lib/validations/doctor";
import { useDoctors } from '@/hooks/useDoctors';
import { useClinics } from '@/hooks/useClinics';
import { useSpecialties } from '@/hooks/useSpecialties';
import Image from 'next/image';
import { FormErrorSummary } from '@/components/forms/FormErrorSummary';
import { useImageUpload } from '@/hooks/useImageUpload';
import { toast } from 'sonner';

function NewDoctorPageContent() {

  const { createDoctor, isCreating, createError, isCreated } = useDoctors({ syncUrl: false });
  const { clinics } = useClinics();
  const { uploadImage, isUploading: isUploadingImage } = useImageUpload();
  const { specialties } = useSpecialties({
    limit: 100,
    isActive: true,
    sortBy: 'name',
    sortOrder: 'asc',
  });
  const [selectedImage, setSelectedImage] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<CreateDoctorPayload>({
    resolver: zodResolver(createDoctorSchema),
    mode: "onChange",
    defaultValues: {
      isActive: true,
      gender: "MALE",
      profileImage: null,
    },
  });

  // Watch form values
  const dni = watch('dni') || '';
  const firstName = watch('firstName') || '';
  const lastName = watch('lastName') || '';
  const cmp = watch('cmp');
  const email = watch('email') || '';
  const phone = watch('phone') || '';
  // const password = watch('password') || '';
  // const confirmPassword = watch('confirmPassword') || '';
  const yearsOfExperience = watch('yearsOfExperience');
  const consultationPrice = watch('consultationPrice');
  const specialtyId = watch('specialtyId') || '';
  const clinicId = watch('clinicId') || '';
  const isActive = watch('isActive') ?? true;
  // const gender = watch('gender');

  // Handle image upload
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Get names for preview
  const selectedSpecialty = specialties.find(s => s.id === specialtyId);
  const selectedClinic = clinics.find(c => c.id === clinicId);

  const onSubmit: SubmitHandler<CreateDoctorPayload> = async (data) => {
    // Create a copy of the data excluding confirmPassword
    const { confirmPassword, ...doctorData } = data;
    
    const _confirmPassword = confirmPassword; // eslint-disable-next-line @typescript-eslint/no-unused-vars

    // Image upload: Si hay una imagen seleccionada, subirla primero
    let profileImageKey = doctorData.profileImage;
    
    if (selectedImage) {
      toast.info('Subiendo imagen de perfil...');
      const s3Key = await uploadImage(selectedImage);
      
      if (!s3Key) {
        toast.error('Error al subir la imagen. Por favor, intenta nuevamente.');
        return;
      }
      
      profileImageKey = s3Key;
      toast.success('Imagen subida correctamente');
    }

    console.log('Doctor data to send:', { ...doctorData, profileImage: profileImageKey });
    
    // Call createDoctor with the S3 key
    createDoctor({ ...doctorData, profileImage: profileImageKey });
  };

  if (isCreated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            ¡Doctor Registrado!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Dr. {firstName} {lastName} ha sido registrado exitosamente.
            Serás redirigido en unos segundos.
          </p>
          <div className="w-6 h-6 border-2 border-green-600 dark:border-green-400 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link 
            href="/admin/doctors"
            className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Doctores
          </Link>
        </div>
      </div>

      {/* Form Validation Errors */}
      {Object.keys(errors).length > 0 && (
        <FormErrorSummary errors={errors} />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-[#131619] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1C2023] rounded-t-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-4">
              <UserCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Nuevo Doctor</h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Completa la información para registrar un nuevo doctor
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {createError && (
          <div className="mx-6 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-200 text-sm font-medium">{createError.message}</p>
          </div>
        )}

        {/* Form Fields */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Personal Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-blue-600 dark:border-blue-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">Información Personal</h3>
              
              {/* Profile Image Upload */}
              <div className="flex justify-center mb-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 text-center">
                    Foto de Perfil
                  </label>
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <div className={`w-32 h-32 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-[#1C2023] flex items-center justify-center overflow-hidden ${imagePreview ? 'border-solid border-blue-400 dark:border-blue-500' : 'hover:border-blue-400 dark:hover:border-blue-500'}`}>
                        {imagePreview ? (
                          <Image
                            src={imagePreview}
                            alt="Preview"
                            width={128}
                            height={128}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <div className="text-center">
                            <Camera className="w-8 h-8 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                            <span className="text-sm text-gray-500 dark:text-gray-400">Subir foto</span>
                          </div>
                        )}
                      </div>
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <input
                      type="file"
                      id="profileImage"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="profileImage"
                      className="mt-3 inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {imagePreview ? 'Cambiar foto' : 'Subir foto'}
                    </label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-1">
                      JPG, PNG o GIF. Máximo 2MB
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* DNI */}
                <div className="space-y-2">
                  <label htmlFor="dni" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    DNI <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="dni"
                      {...register("dni")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.dni ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="12345678"
                      maxLength={8}
                    />
                  </div>
                  {errors.dni && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.dni.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    8 dígitos
                  </p>
                </div>

                {/* First Name */}
                <div className="space-y-2">
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nombres <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="firstName"
                      {...register("firstName")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.firstName ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="Ej: Juan Carlos"
                      maxLength={50}
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Apellidos <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    {...register("lastName")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.lastName ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                    }`}
                    placeholder="Ej: Pérez García"
                    maxLength={50}
                  />
                  {errors.lastName && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      {...register("email")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.email ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="doctor@clinica.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Teléfono
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      {...register("phone")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.phone ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="+51 987-654-321"
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Contraseña <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      {...register("password")}
                      className={`w-full px-4 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.password ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.password.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Mínimo 8 caracteres, incluir mayúscula, minúscula y número
                  </p>
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Confirmar Contraseña <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      {...register("confirmPassword")}
                      className={`w-full px-4 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.confirmPassword ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                {/* Date of Birth */}
                <div className="space-y-2">
                  <label htmlFor="dayOfBirth" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Fecha de Nacimiento <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      id="dayOfBirth"
                      {...register("dayOfBirth")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.dayOfBirth ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                    />
                  </div>
                  {errors.dayOfBirth && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.dayOfBirth.message}
                    </p>
                  )}
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Género <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <select
                    id="gender"
                    {...register("gender")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.gender ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <option value="MALE">Masculino</option>
                    <option value="FEMALE">Femenino</option>
                  </select>
                  {errors.gender && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.gender.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-green-600 dark:border-green-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">Información Profesional</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* CMP */}
                <div className="space-y-2">
                  <label htmlFor="cmp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    CMP (Colegio Médico) <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Stethoscope className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="cmp"
                      {...register("cmp", { valueAsNumber: true })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.cmp ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="123456"
                    />
                  </div>
                  {errors.cmp && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.cmp.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Solo números
                  </p>
                </div>

                {/* Specialty */}
                <div className="space-y-2">
                  <label htmlFor="specialty" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Especialidad <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <select
                    id="specialty"
                    {...register("specialtyId")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.specialtyId ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <option value="">Seleccionar especialidad</option>
                    {specialties.map((specialty) => (
                      <option key={specialty.id} value={specialty.id}>
                        {specialty.name}
                      </option>
                    ))}
                  </select>
                  {errors.specialtyId && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.specialtyId.message}
                    </p>
                  )}
                </div>

                {/* Clinic */}
                <div className="space-y-2">
                  <label htmlFor="clinic" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Clínica <span className="text-red-500 dark:text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      id="clinic"
                      {...register("clinicId")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.clinicId ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      <option value="">Seleccionar clínica</option>
                      {clinics.map((clinic) => (
                        <option key={clinic.id} value={clinic.id}>
                          {clinic.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.clinicId && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.clinicId.message}
                    </p>
                  )}
                </div>

                {/* Years of Experience */}
                <div className="space-y-2">
                  <label htmlFor="yearsOfExperience" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Años de Experiencia
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <GraduationCap className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="yearsOfExperience"
                      {...register("yearsOfExperience", { valueAsNumber: true })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.yearsOfExperience ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="5"
                      min="0"
                      max="50"
                    />
                  </div>
                  {errors.yearsOfExperience && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.yearsOfExperience.message}
                    </p>
                  )}
                </div>

                {/* Consultation Price */}
                <div className="space-y-2">
                  <label htmlFor="consultationPrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Precio de Consulta (S/.)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="consultationPrice"
                      {...register("consultationPrice", { valueAsNumber: true })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.consultationPrice ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700" : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="150"
                      min="0"
                      max="1000"
                      step="0.01"
                    />
                  </div>
                  {errors.consultationPrice && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.consultationPrice.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Estado Inicial
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setValue("isActive", !isActive, { shouldDirty: true })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#131619] ${
                    isActive ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-gray-200 transition-transform ${
                      isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {isActive ? (
                    <span className="flex items-center text-green-600 dark:text-green-400">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Activo (disponible para citas)
                    </span>
                  ) : (
                    <span className="flex items-center text-gray-500 dark:text-gray-400">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Inactivo (no disponible para citas)
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Preview Card */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-blue-600 dark:border-blue-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Vista Previa</h3>
              <div className="bg-white dark:bg-[#1C2023] rounded-lg p-4 shadow-sm border border-transparent dark:border-gray-700/60">
                <div className="flex items-start space-x-4">
                  {/* Profile Image Preview */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-[#1C2023] overflow-hidden">
                      {imagePreview ? (
                        <Image
                          src={imagePreview}
                          alt="Doctor preview"
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 truncate">
                          Dr. {firstName || 'Nombre'} {lastName || 'Apellido'}
                        </h4>
                        <div className="text-sm text-gray-600 dark:text-gray-300 mt-1 space-y-1">
                          {dni && (
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-gray-400 mr-2" />
                              <span>DNI: {dni}</span>
                            </div>
                          )}
                          {cmp && (
                            <div className="flex items-center">
                              <Stethoscope className="w-4 h-4 text-gray-400 mr-2" />
                              <span>CMP: {cmp}</span>
                            </div>
                          )}
                          {selectedSpecialty && (
                            <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                              {selectedSpecialty.name}
                            </div>
                          )}
                          {selectedClinic && (
                            <div className="flex items-center">
                              <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="truncate">{selectedClinic.name}</span>
                            </div>
                          )}
                          {email && (
                            <div className="flex items-center">
                              <Mail className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="truncate">{email}</span>
                            </div>
                          )}
                          {phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 text-gray-400 mr-2" />
                              <span>{phone}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400 mt-2">
                            {yearsOfExperience && (
                              <span className="flex items-center">
                                <GraduationCap className="w-3 h-3 mr-1" />
                                {yearsOfExperience} años exp.
                              </span>
                            )}
                            {consultationPrice && (
                              <span className="flex items-center">
                                <DollarSign className="w-3 h-3 mr-1" />
                                S/. {consultationPrice}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isActive 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' 
                            : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                        }`}>
                          {isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-[#1C2023] border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
          <div className="flex items-center justify-between">
            <Link
              href="/admin/doctors"
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors"
            >
              Cancelar
            </Link>
            
            <button
              type="submit"
              disabled={!isValid || isCreating || isUploadingImage}
              className={`inline-flex items-center px-6 py-2 text-sm font-medium rounded-lg transition-all ${
                isValid && !isCreating && !isUploadingImage
                  ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-300 cursor-not-allowed'
              }`}
            >
              {isUploadingImage ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Subiendo imagen...
                </>
              ) : isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Registrando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Registrar Doctor
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Help Card */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">Consejos para registrar doctores</h3>
            <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
              <li>• El DNI debe ser válido y único en el sistema</li>
              <li>• El CMP debe ser válido y único en el sistema</li>
              <li>• Verifica que el email sea correcto para el acceso al sistema</li>
              <li>• La foto de perfil debe ser menor a 2MB (JPG, PNG o GIF)</li>
              <li>• Los años de experiencia y precio de consulta son opcionales</li>
              <li>• Una vez registrado, el doctor podrá configurar sus horarios</li>
              <li>• Puedes crear el doctor como inactivo y activarlo después</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewDoctorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-96">
          <div className="text-center animate-fade-in">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando formulario de nuevo doctor...</p>
          </div>
        </div>
      }
    >
      <NewDoctorPageContent />
    </Suspense>
  );
}