"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Save,
  AlertCircle,
  AlertTriangle,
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
  EyeOff,
  Loader2,
  History,
  Users,
  Info,
} from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateDoctorSchema,
  UpdateDoctorPayload,
  UpdateDoctorFormData,
} from "@/lib/validations/doctor";
import {
  useDoctors,
  useDoctor,
  useDoctorCanDeactivate,
} from "@/hooks/useDoctors";
import { useSpecialties } from "@/hooks/useSpecialties";
import { useClinics } from "@/hooks/useClinics";
import type { CanDeactivateDoctorResponse } from "@/types/doctor";
import { getCdnUrl } from "@/lib/cdn";
import Image from "next/image";
import { toast } from "sonner";
import { FormErrorSummary } from "@/components/forms/FormErrorSummary";
import { useImageUpload } from "@/hooks/useImageUpload";

export default function EditDoctorPage() {
  const params = useParams();
  const doctorId = params?.id as string;

  const { updateDoctor, isUpdating, updateError, isUpdated } = useDoctors({
    syncUrl: false,
  });
  const {
    data: doctor,
    isLoading: isDoctorLoading,
    isError: isDoctorError,
  } = useDoctor(doctorId);
  const { uploadImage, isUploading: isUploadingImage } = useImageUpload();
  const { specialties } = useSpecialties({
    limit: 100,
    isActive: true,
    sortBy: "name",
    sortOrder: "asc",
  });
  const { clinics } = useClinics();

  const { refetch: refetchCanDeactivate, isFetching: isCheckingDeactivate } =
    useDoctorCanDeactivate(doctorId);

  const [showDeactivateWarning, setShowDeactivateWarning] =
    React.useState(false);
  const [deactivationBlocked, setDeactivationBlocked] = React.useState(false);
  const [deactivationInfo, setDeactivationInfo] =
    React.useState<CanDeactivateDoctorResponse | null>(null);
  const [deactivationErrorMessage, setDeactivationErrorMessage] =
    React.useState<string | null>(null);

  const [selectedImage, setSelectedImage] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [showSpecialtyChangeModal, setShowSpecialtyChangeModal] =
    React.useState(false);
  const [pendingFormData, setPendingFormData] =
    React.useState<UpdateDoctorPayload | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid, isDirty, dirtyFields },
  } = useForm<UpdateDoctorFormData>({
    resolver: zodResolver(updateDoctorSchema),
    mode: "onTouched",
  });

  console.log("Dirty fields:", dirtyFields);
  console.log("isValid:", isValid, "isDirty:", isDirty, "errors:", errors);

  const doctorImageUrl = doctor?.user?.profileImage
    ? getCdnUrl(doctor.user.profileImage)
    : null;

  // Initialize form with doctor data
  React.useEffect(() => {
    if (doctor) {
      reset({
        dni: doctor.user?.dni || "",
        firstName: doctor.user?.firstName || "",
        lastName: doctor.user?.lastName || "",
        email: doctor.user?.email || "",
        phone: doctor.user?.phone || "",
        dayOfBirth: doctor.user?.dayOfBirth
          ? new Date(doctor.user.dayOfBirth).toISOString().split("T")[0]
          : "",
        gender: doctor.user?.gender || "MALE",
        cmp: doctor.cmp || undefined,
        yearsOfExperience: doctor.yearsOfExperience || undefined,
        consultationPrice: doctor.consultationPrice || undefined,
        specialtyId: doctor.specialty?.id || "",
        clinicId: doctor.clinic?.id || "",
        isActive: doctor.isActive ?? true,
        profileImage: doctor.user?.profileImage || null,
      });

      // Set current profile image as preview
      if (doctor.user?.profileImage) {
        setImagePreview(doctorImageUrl);
      }
    }
  }, [doctor, reset]);

  // Watch form values
  const dni = watch("dni") || "";
  const firstName = watch("firstName") || "";
  const lastName = watch("lastName") || "";
  // const cmp = watch('cmp');
  // const email = watch('email') || '';
  // const phone = watch('phone') || '';
  // const password = watch('password') || '';
  // const confirmPassword = watch('confirmPassword') || '';
  // const yearsOfExperience = watch('yearsOfExperience');
  const consultationPrice = watch("consultationPrice");
  const specialtyId = watch("specialtyId") || "";
  const clinicId = watch("clinicId") || "";
  const isActive = watch("isActive") ?? true;
  // const gender = watch('gender');

  // Get names for preview
  const selectedSpecialty = specialties.find((s) => s.id === specialtyId);
  const selectedClinic = clinics.find((c) => c.id === clinicId);

  // Handle image upload
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Guardar archivo seleccionado en estado local para subirlo luego
      setSelectedImage(file);

      // Marcar el campo profileImage como modificado para que isDirty sea true
      // No necesitamos el valor real aquí (el backend usará la key de S3),
      // solo que react-hook-form detecte que hubo un cambio en este campo.
      setValue("profileImage", file.name, { shouldDirty: true });

      // Actualizar preview local
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(doctorImageUrl || null);
  };

  const handleStatusToggle = async () => {
    if (!doctor) return;

    const newStatus = !isActive;
    setDeactivationErrorMessage(null);

    if (!newStatus && doctor.isActive) {
      setShowDeactivateWarning(true);
      setDeactivationBlocked(false);
      setDeactivationInfo(null);

      const result = await refetchCanDeactivate();

      if (result.error) {
        setDeactivationErrorMessage(
          result.error instanceof Error
            ? result.error.message
            : "No se pudo validar la desactivación. Intenta nuevamente."
        );
        setDeactivationBlocked(true);
        return;
      }

      const validation = result.data ?? null;
      setDeactivationInfo(validation);

      if (validation && !validation.canDeactivate) {
        setDeactivationBlocked(true);
        return;
      }
    } else {
      setShowDeactivateWarning(false);
      setDeactivationBlocked(false);
      setDeactivationInfo(null);
      setDeactivationErrorMessage(null);
    }

    if (deactivationBlocked) return;

    setValue("isActive", newStatus, { shouldDirty: true });
  };

  const handleReset = () => {
    if (doctor) {
      reset({
        dni: doctor.user?.dni || "",
        firstName: doctor.user?.firstName || "",
        lastName: doctor.user?.lastName || "",
        email: doctor.user?.email || "",
        phone: doctor.user?.phone || "",
        dayOfBirth: doctor.user?.dayOfBirth
          ? new Date(doctor.user.dayOfBirth).toISOString().split("T")[0]
          : "",
        gender: doctor.user?.gender || "MALE",
        cmp: doctor.cmp || undefined,
        yearsOfExperience: doctor.yearsOfExperience || undefined,
        consultationPrice: doctor.consultationPrice || undefined,
        specialtyId: doctor.specialty?.id || "",
        clinicId: doctor.clinic?.id || "",
        isActive: doctor.isActive ?? true,
        profileImage: doctor.user?.profileImage || null,
      });

      // Reset image preview
      if (doctor.user?.profileImage) {
        setImagePreview(doctorImageUrl);
      } else {
        setImagePreview(null);
      }
      setSelectedImage(null);
      setShowDeactivateWarning(false);
      setDeactivationBlocked(false);
      setDeactivationInfo(null);
      setDeactivationErrorMessage(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const onSubmit: SubmitHandler<UpdateDoctorPayload> = async (data) => {
    if (!doctor) return;

    setDeactivationErrorMessage(null);

    // VALIDACIÓN PROACTIVA: Advertir si cambia la especialidad y tiene citas futuras
    if (data.specialtyId && data.specialtyId !== doctor.specialty?.id) {
      if (
        doctor.upcomingAppointmentsCount &&
        doctor.upcomingAppointmentsCount > 0
      ) {
        // Guardar los datos y mostrar el modal
        setPendingFormData(data);
        setShowSpecialtyChangeModal(true);
        return; // Detener hasta que el usuario confirme
      }
    }

    if (data.isActive === false && doctor.isActive) {
      const result = await refetchCanDeactivate();

      if (result.error) {
        setDeactivationErrorMessage(
          result.error instanceof Error
            ? result.error.message
            : "No se pudo validar la desactivación. Intenta nuevamente."
        );
        setShowDeactivateWarning(true);
        setDeactivationBlocked(true);
        return;
      }

      const validation = result.data ?? null;
      setDeactivationInfo(validation);

      if (validation && !validation.canDeactivate) {
        setShowDeactivateWarning(true);
        setDeactivationBlocked(true);
        return;
      }
    }

    // Only send changed fields
    const changedData: Partial<UpdateDoctorPayload> = {};

    // Personal information changes
    if (data.dni !== doctor.user?.dni) changedData.dni = data.dni;
    if (data.firstName !== doctor.user?.firstName)
      changedData.firstName = data.firstName;
    if (data.lastName !== doctor.user?.lastName)
      changedData.lastName = data.lastName;
    if (data.email !== doctor.user?.email) changedData.email = data.email;
    if (data.phone !== (doctor.user?.phone || ""))
      changedData.phone = data.phone;
    if (data.gender !== doctor.user?.gender) changedData.gender = data.gender;

    // Date comparison needs special handling
    const currentDate = doctor.user?.dayOfBirth
      ? new Date(doctor.user.dayOfBirth).toISOString().split("T")[0]
      : "";
    if (data.dayOfBirth !== currentDate)
      changedData.dayOfBirth = data.dayOfBirth;

    // Professional information changes
    if (data.cmp !== doctor.cmp) changedData.cmp = data.cmp;
    if (data.yearsOfExperience !== doctor.yearsOfExperience)
      changedData.yearsOfExperience = data.yearsOfExperience;
    if (data.consultationPrice !== doctor.consultationPrice)
      changedData.consultationPrice = data.consultationPrice;
    if (data.specialtyId !== doctor.specialty?.id)
      changedData.specialtyId = data.specialtyId;
    if (data.clinicId !== doctor.clinic?.id)
      changedData.clinicId = data.clinicId;
    if (data.isActive !== doctor.isActive) changedData.isActive = data.isActive;

    // Password changes
    if (data.password && data.password.trim() !== "") {
      changedData.password = data.password;
      // changedData.confirmPassword = data.confirmPassword;
    }

    // Image upload: Si hay una imagen seleccionada, subirla primero
    if (selectedImage) {
      toast.info("Subiendo imagen de perfil...");
      const s3Key = await uploadImage(selectedImage);

      if (!s3Key) {
        toast.error("Error al subir la imagen. Por favor, intenta nuevamente.");
        return;
      }

      changedData.profileImage = s3Key;
      toast.success("Imagen subida correctamente");
    }

    console.log("Doctor data to update:", changedData);

    // Call updateDoctor with only changed data
    updateDoctor({ id: doctorId, data: changedData as UpdateDoctorPayload });
  };

  // Loading state
  if (isDoctorLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-6">
            <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Cargando Doctor
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Por favor espera mientras cargamos la información del doctor...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (isDoctorError || !doctor) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Error al Cargar
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            No se pudo cargar la información del doctor. Puede que el doctor no
            exista o haya un problema de conexión.
          </p>
          <Link
            href="/admin/doctors"
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a Doctores
          </Link>
        </div>
      </div>
    );
  }

  // Success state
  if (isUpdated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            ¡Doctor Actualizado!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Dr. {firstName} {lastName} ha sido actualizado exitosamente.
          </p>
          <Link href="/admin/doctors">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Volver a Doctores
            </button>
          </Link>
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

        <div className="flex items-center space-x-3">
          {isDirty && (
            <div className="flex items-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg border border-amber-200 dark:border-amber-800">
              <AlertCircle className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">
                Tienes cambios sin guardar
              </span>
            </div>
          )}

          {/* <Link href={`/admin/doctors/${doctorId}/schedule`}>
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 transition-colors">
              Ver Horario
            </button>
          </Link> */}

          <Link href={`/admin/doctors/${doctorId}/appointments`}>
            <button className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800 transition-colors">
              Ver Citas
            </button>
          </Link>
        </div>
      </div>

      {/* Form Validation Errors */}
      {Object.keys(errors).length > 0 && <FormErrorSummary errors={errors} />}

      {/* Stats Cards */}
      {doctor && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  Pacientes
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {doctor.attendedPatients ?? 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  Citas
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {doctor.attendedAppointments ?? 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <GraduationCap className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  Experiencia
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {doctor.yearsOfExperience || 0} años
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1C2023] rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <History className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  Actualizado
                </p>
                <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                  {formatDate(doctor.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white dark:bg-[#131619] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
      >
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1C2023] rounded-t-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-4">
              <UserCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Editar Doctor: Dr. {doctor.user?.firstName}{" "}
                {doctor.user?.lastName}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Actualiza la información del doctor
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {updateError && (
          <div className="mx-6 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-200 text-sm font-medium">
              {updateError.message}
            </p>
          </div>
        )}

        {/* Form Fields */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Personal Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-blue-600 dark:border-blue-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
                Información Personal
              </h3>

              {/* Profile Image Upload */}
              <div className="flex justify-center mb-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 text-center">
                    Foto de Perfil
                  </label>
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <div
                        className={`w-32 h-32 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-[#1C2023] flex items-center justify-center overflow-hidden ${
                          imagePreview
                            ? "border-solid border-blue-400 dark:border-blue-500"
                            : "hover:border-blue-400 dark:hover:border-blue-500"
                        }`}
                      >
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
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              Subir foto
                            </span>
                          </div>
                        )}
                      </div>
                      {selectedImage && (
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
                      {selectedImage
                        ? "Cambiar foto"
                        : imagePreview
                        ? "Actualizar foto"
                        : "Subir foto"}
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
                  <label
                    htmlFor="dni"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    DNI <span className="text-red-500">*</span>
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
                        errors.dni
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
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
                    {dni.length}/8 caracteres
                  </p>
                </div>

                {/* First Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Nombres <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    {...register("firstName")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.firstName
                        ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    placeholder="Juan Carlos"
                    maxLength={50}
                  />
                  {errors.firstName && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.firstName.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {firstName.length}/50 caracteres
                  </p>
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Apellidos <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    {...register("lastName")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.lastName
                        ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    placeholder="Pérez García"
                    maxLength={50}
                  />
                  {errors.lastName && (
                    <p className="text-red-600 dark:text-red-400 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.lastName.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {lastName.length}/50 caracteres
                  </p>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Email <span className="text-red-500">*</span>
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
                        errors.email
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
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
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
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
                        errors.phone
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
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
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Nueva Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      {...register("password")}
                      className={`w-full px-4 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.password
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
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
                    Dejar vacío para mantener la contraseña actual
                  </p>
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Confirmar Nueva Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      {...register("confirmPassword")}
                      className={`w-full px-4 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.confirmPassword
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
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
                  <label
                    htmlFor="dayOfBirth"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Fecha de Nacimiento <span className="text-red-500">*</span>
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
                        errors.dayOfBirth
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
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
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Género <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="gender"
                    {...register("gender")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.gender
                        ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <option value="MALE">Masculino</option>
                    <option value="FEMALE">Femenino</option>
                  </select>
                  {errors.gender && (
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.gender.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border-l-4 border-green-600 dark:border-green-400">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-4">
                Información Profesional
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* CMP */}
                <div className="space-y-2">
                  <label
                    htmlFor="cmp"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    CMP (Colegio Médico) <span className="text-red-500">*</span>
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
                        errors.cmp
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="123456"
                      maxLength={20}
                    />
                  </div>
                  {errors.cmp && (
                    <p className="text-red-600 text-sm flex items-center">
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
                  <label
                    htmlFor="specialty"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Especialidad <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="specialty"
                    {...register("specialtyId")}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                      errors.specialtyId
                        ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                        : "border-gray-300 dark:border-gray-600"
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
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.specialtyId.message}
                    </p>
                  )}
                </div>

                {/* Clinic */}
                <div className="space-y-2">
                  <label
                    htmlFor="clinic"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Clínica <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      id="clinic"
                      {...register("clinicId")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.clinicId
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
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
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.clinicId.message}
                    </p>
                  )}
                </div>

                {/* Years of Experience */}
                <div className="space-y-2">
                  <label
                    htmlFor="yearsOfExperience"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Años de Experiencia
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <GraduationCap className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="yearsOfExperience"
                      {...register("yearsOfExperience", {
                        valueAsNumber: true,
                      })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.yearsOfExperience
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="5"
                      min="0"
                      max="50"
                    />
                  </div>
                  {errors.yearsOfExperience && (
                    <p className="text-red-600 text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.yearsOfExperience.message}
                    </p>
                  )}
                </div>

                {/* Consultation Price */}
                <div className="space-y-2">
                  <label
                    htmlFor="consultationPrice"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Precio de Consulta (S/.)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      id="consultationPrice"
                      {...register("consultationPrice", {
                        valueAsNumber: true,
                      })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-[#0D0F10] text-gray-900 dark:text-gray-100 ${
                        errors.consultationPrice
                          ? "border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-700"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                      placeholder="100.00"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  {errors.consultationPrice && (
                    <p className="text-red-600 text-sm flex items-center">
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
                Estado del Doctor
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handleStatusToggle}
                  disabled={isUpdating || isCheckingDeactivate}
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
              {showDeactivateWarning && (
                <div className="space-y-3 mt-3">
                  {isCheckingDeactivate && (
                    <div className="flex items-center text-sm text-blue-600">
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Validando si el doctor puede ser desactivado...
                    </div>
                  )}

                  {deactivationErrorMessage && (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg text-sm text-red-700 dark:text-red-200 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 mt-0.5" />
                      <span>{deactivationErrorMessage}</span>
                    </div>
                  )}

                  {deactivationInfo && !deactivationInfo.canDeactivate && (
                    <div className="space-y-3">
                      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 rounded-lg">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                          <div>
                            <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                              No se puede desactivar al doctor actualmente
                            </p>
                            {deactivationInfo.reasons.length > 0 && (
                              <ul className="mt-2 space-y-1 text-sm text-red-700 dark:text-red-200">
                                {deactivationInfo.reasons.map(
                                  (reason, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start"
                                    >
                                      <span className="mr-2">•</span>
                                      <span>{reason}</span>
                                    </li>
                                  )
                                )}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>

                      {deactivationInfo.metadata && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="p-3 bg-gray-100 dark:bg-[#1C2023] rounded-lg text-center border border-gray-200 dark:border-gray-700">
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                              {deactivationInfo.metadata.upcomingAppointments}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              Citas futuras
                            </p>
                          </div>
                          <div className="p-3 bg-gray-100 dark:bg-[#1C2023] rounded-lg text-center border border-gray-200 dark:border-gray-700">
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                              {deactivationInfo.metadata.activeSchedules}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              Horarios activos
                            </p>
                          </div>
                          <div className="p-3 bg-gray-100 dark:bg-[#1C2023] rounded-lg text-center border border-gray-200 dark:border-gray-700">
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                              {deactivationInfo.metadata.activePatients}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              Pacientes en seguimiento
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {deactivationInfo && deactivationInfo.canDeactivate && (
                    <div className="space-y-3">
                      <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/40 rounded-lg">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                          <div>
                            <p className="text-sm font-semibold text-green-700 dark:text-green-300">
                              El doctor puede ser desactivado
                            </p>
                            <p className="text-sm text-green-700 dark:text-green-200 mt-1">
                              No se encontraron citas futuras ni horarios
                              activos que bloqueen la desactivación.
                            </p>
                          </div>
                        </div>
                      </div>

                      {deactivationInfo.warnings.length > 0 && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg">
                          <div className="flex items-start gap-2">
                            <Info className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                            <div>
                              <p className="text-sm font-semibold text-blue-700 dark:text-blue-200">
                                Consideraciones
                              </p>
                              <ul className="mt-2 space-y-1 text-sm text-blue-700 dark:text-blue-200">
                                {deactivationInfo.warnings.map(
                                  (warning, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start"
                                    >
                                      <span className="mr-2">•</span>
                                      <span>{warning}</span>
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Preview Card */}
            {(firstName || lastName || selectedSpecialty || selectedClinic) && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-3">
                  Vista Previa del Doctor
                </h3>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center overflow-hidden">
                    {imagePreview ? (
                      <Image
                        src={imagePreview}
                        alt="Preview"
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserCheck className="w-8 h-8 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-200">
                      Dr. {firstName} {lastName}
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-200">
                      {selectedSpecialty?.name ||
                        "Especialidad no seleccionada"}
                    </p>
                    <p className="text-sm text-blue-600 dark:text-blue-300">
                      {selectedClinic?.name || "Clínica no seleccionada"}
                    </p>
                    {consultationPrice && (
                      <p className="text-sm text-blue-600 dark:text-blue-300">
                        S/. {consultationPrice.toFixed(2)} por consulta
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Metadata */}
            {doctor && (
              <div className="bg-gray-50 dark:bg-[#0D0F10] rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
                  Información del Registro
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      ID:
                    </span>
                    <span className="ml-2 font-mono text-gray-900 dark:text-gray-100">
                      {doctor.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      Usuario ID:
                    </span>
                    <span className="ml-2 font-mono text-gray-900 dark:text-gray-100">
                      {doctor.user?.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      Creado:
                    </span>
                    <span className="ml-2 text-gray-900 dark:text-gray-100">
                      {formatDate(doctor.createdAt)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">
                      CMP:
                    </span>
                    <span className="ml-2 text-gray-900 dark:text-gray-100">
                      {doctor.cmp}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-[#1C2023] border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link
                href="/admin/doctors"
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors"
              >
                Cancelar
              </Link>

              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#0D0F10] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2326] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-[#131619] transition-colors"
                >
                  Descartar Cambios
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={isUpdating || isUploadingImage || !isDirty}
              className={`inline-flex items-center px-6 py-2 text-sm font-medium rounded-lg transition-all ${
                !isUpdating && !isUploadingImage && isDirty
                  ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-300 cursor-not-allowed"
              }`}
            >
              {isUploadingImage ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Subiendo imagen...
                </>
              ) : isUpdating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isDirty ? "Guardar Cambios" : "Sin Cambios"}
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Help Card */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-1">
              Consejos para editar doctores
            </h3>
            <ul className="text-sm text-blue-700 dark:text-blue-200 space-y-1">
              <li>• Los cambios se aplicarán inmediatamente al guardar</li>
              <li>
                • Puedes gestionar las citas desde el botón &quot;Ver
                Citas&quot;
              </li>
              <li>• Desactivar un doctor cancelará sus citas pendientes</li>
              <li>• La foto de perfil mejora la confianza de los pacientes</li>
              <li>• El precio de consulta se mostrará a los pacientes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal de Confirmación de Cambio de Especialidad */}
      {showSpecialtyChangeModal && pendingFormData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#1C2023] rounded-xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-start p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex-shrink-0 p-3 bg-amber-100 dark:bg-amber-900/30 rounded-full mr-4">
                <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  ⚠️ Cambio de Especialidad Bloqueado
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Este doctor tiene citas futuras programadas
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Calendar className="w-5 h-5 text-amber-600 dark:text-amber-400 mr-2" />
                  <span className="font-semibold text-amber-900 dark:text-amber-200">
                    {doctor?.upcomingAppointmentsCount} cita(s) futura(s)
                  </span>
                </div>
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  El sistema NO permitirá cambiar la especialidad mientras
                  existan citas futuras programadas.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Para cambiar la especialidad, primero debe:
                </p>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                    <span>
                      Esperar a que se completen todas las citas futuras
                    </span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 mr-2 mt-0.5 flex-shrink-0" />
                    <span>
                      Cancelar o reprogramar las citas futuras manualmente
                    </span>
                  </li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40 rounded-lg p-3">
                <div className="flex items-start">
                  <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-blue-800 dark:text-blue-200">
                    Si intentas guardar de todos modos, el backend rechazará el
                    cambio y verás un mensaje de error.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#131619] rounded-b-xl">
              <button
                type="button"
                onClick={() => {
                  setShowSpecialtyChangeModal(false);
                  setPendingFormData(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-[#1C2023] border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-[#252A2E] focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSpecialtyChangeModal(false);
                  toast.error(
                    `No se puede cambiar la especialidad. El doctor tiene ${doctor?.upcomingAppointmentsCount} cita(s) futura(s).`,
                    {
                      duration: 5000,
                      description:
                        "Por favor, gestiona las citas futuras antes de cambiar la especialidad.",
                    }
                  );
                  setPendingFormData(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-lg hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
