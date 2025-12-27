"use client";

import React, { Suspense } from "react";

import Link from "next/link";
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
  EyeOff,
} from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createDoctorSchema,
  CreateDoctorPayload,
} from "@/lib/validations/doctor";
import { useDoctors } from "@/hooks/useDoctors";
import { useClinics } from "@/hooks/useClinics";
import { useSpecialties } from "@/hooks/useSpecialties";
import Image from "next/image";
import { FormErrorSummary } from "@/components/forms/FormErrorSummary";
import { useImageUpload } from "@/hooks/useImageUpload";
import { toast } from "sonner";

function NewDoctorPageContent() {
  const { createDoctor, isCreating, createError, isCreated } = useDoctors({
    syncUrl: false,
  });
  const { clinics } = useClinics();
  const { uploadImage, isUploading: isUploadingImage } = useImageUpload();
  const { specialties } = useSpecialties({
    limit: 100,
    isActive: true,
    sortBy: "name",
    sortOrder: "asc",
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
  const dni = watch("dni") || "";
  const firstName = watch("firstName") || "";
  const lastName = watch("lastName") || "";
  const cmp = watch("cmp");
  const email = watch("email") || "";
  const phone = watch("phone") || "";
  // const password = watch('password') || '';
  // const confirmPassword = watch('confirmPassword') || '';
  const yearsOfExperience = watch("yearsOfExperience");
  const consultationPrice = watch("consultationPrice");
  const specialtyId = watch("specialtyId") || "";
  const clinicId = watch("clinicId") || "";
  const isActive = watch("isActive") ?? true;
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
  const selectedSpecialty = specialties.find((s) => s.id === specialtyId);
  const selectedClinic = clinics.find((c) => c.id === clinicId);

  const onSubmit: SubmitHandler<CreateDoctorPayload> = async (data) => {
    // Create a copy of the data excluding confirmPassword
    const { confirmPassword, ...doctorData } = data;

    const _confirmPassword = confirmPassword; // eslint-disable-next-line @typescript-eslint/no-unused-vars

    // Image upload: Si hay una imagen seleccionada, subirla primero
    let profileImageKey = doctorData.profileImage;

    if (selectedImage) {
      toast.info("Subiendo imagen de perfil...");
      const s3Key = await uploadImage(selectedImage);

      if (!s3Key) {
        toast.error("Error al subir la imagen. Por favor, intenta nuevamente.");
        return;
      }

      profileImageKey = s3Key;
      toast.success("Imagen subida correctamente");
    }

    console.log("Doctor data to send:", {
      ...doctorData,
      profileImage: profileImageKey,
    });

    // Call createDoctor with the S3 key
    createDoctor({ ...doctorData, profileImage: profileImageKey });
  };

  if (isCreated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-card border border-card-border rounded-lg shadow-lg p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-success/15 rounded-full mb-6">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-4">
            ¡Doctor Registrado!
          </h1>
          <p className="text-muted-foreground mb-6">
            Dr. {firstName} {lastName} ha sido registrado exitosamente. Serás
            redirigido en unos segundos.
          </p>
          <div className="w-6 h-6 border-2 border-success border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/doctors"
            className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Doctores
          </Link>
        </div>
      </div>

      {/* Form Validation Errors */}
      {Object.keys(errors).length > 0 && <FormErrorSummary errors={errors} />}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-card rounded-lg shadow-lg border border-card-border"
      >
        {/* Form Header */}
        <div className="px-6 py-4 border-b border-border bg-card rounded-t-lg">
          <div className="flex items-center">
            <div className="p-2 bg-primary/10 rounded-lg mr-4">
              <UserCheck className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">
                Nuevo Doctor
              </h1>
              <p className="text-sm text-muted-foreground">
                Completa la información para registrar un nuevo doctor
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {createError && (
          <div className="mx-6 mt-6 p-4 bg-error/15 border border-error/30 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-error mr-3 flex-shrink-0" />
            <p className="text-error text-sm font-medium">
              {createError.message}
            </p>
          </div>
        )}

        {/* Form Fields */}
        <div className="p-6">
          <div className="space-y-6">
            {/* Personal Information */}
            <div className="bg-muted/20 rounded-lg p-4 border-l-4 border-primary">
              <h3 className="text-sm font-medium text-foreground mb-4">
                Información Personal
              </h3>

              {/* Profile Image Upload */}
              <div className="flex justify-center mb-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-muted-foreground text-center">
                    Foto de Perfil
                  </label>
                  <div className="flex flex-col items-center">
                    <div className="relative">
                      <div
                        className={`w-32 h-32 rounded-full border-2 border-dashed border-input bg-input-background flex items-center justify-center overflow-hidden ${
                          imagePreview
                            ? "border-solid border-ring"
                            : "hover:border-ring"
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
                            <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                            <span className="text-sm text-muted-foreground">
                              Subir foto
                            </span>
                          </div>
                        )}
                      </div>
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-full p-1 shadow-lg transition-colors"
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
                      className="mt-3 inline-flex items-center px-4 py-2 text-sm font-medium text-primary bg-primary/10 border border-primary/20 rounded-lg hover:bg-primary/20 cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {imagePreview ? "Cambiar foto" : "Subir foto"}
                    </label>
                    <p className="text-xs text-muted-foreground text-center mt-1">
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
                    className="block text-sm font-medium text-muted-foreground"
                  >
                    DNI <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <input
                      type="text"
                      id="dni"
                      {...register("dni")}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all bg-input-background text-input-text focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] ${
                        errors.dni ? "border-error bg-error/10" : "border-input"
                      }`}
                      placeholder="12345678"
                      maxLength={8}
                    />
                  </div>
                  {errors.dni && (
                    <p className="text-error text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.dni.message}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">8 dígitos</p>
                </div>

                {/* Years of Experience */}
                <div className="space-y-2">
                  <label
                    htmlFor="yearsOfExperience"
                    className="block text-sm font-medium text-muted-foreground"
                  >
                    Años de Experiencia
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <GraduationCap className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <input
                      type="number"
                      id="yearsOfExperience"
                      {...register("yearsOfExperience", {
                        valueAsNumber: true,
                      })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all bg-input-background text-input-text focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] ${
                        errors.yearsOfExperience
                          ? "border-error bg-error/10"
                          : "border-input"
                      }`}
                      placeholder="5"
                      min="0"
                      max="50"
                    />
                  </div>
                  {errors.yearsOfExperience && (
                    <p className="text-error text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.yearsOfExperience.message}
                    </p>
                  )}
                </div>

                {/* Consultation Price */}
                <div className="space-y-2">
                  <label
                    htmlFor="consultationPrice"
                    className="block text-sm font-medium text-muted-foreground"
                  >
                    Precio de Consulta (S/.)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <input
                      type="number"
                      id="consultationPrice"
                      {...register("consultationPrice", {
                        valueAsNumber: true,
                      })}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all bg-input-background text-input-text focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] ${
                        errors.consultationPrice
                          ? "border-error bg-error/10"
                          : "border-input"
                      }`}
                      placeholder="150"
                      min="0"
                      max="1000"
                      step="0.01"
                    />
                  </div>
                  {errors.consultationPrice && (
                    <p className="text-error text-sm flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {errors.consultationPrice.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-muted-foreground">
                Estado Inicial
              </label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() =>
                    setValue("isActive", !isActive, { shouldDirty: true })
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-[3px] focus:ring-ring/50 ${
                    isActive ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                      isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-sm text-foreground">
                  {isActive ? (
                    <span className="flex items-center text-success">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Activo (disponible para citas)
                    </span>
                  ) : (
                    <span className="flex items-center text-muted-foreground">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Inactivo (no disponible para citas)
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Preview Card */}
            <div className="bg-muted/20 rounded-lg p-4 border-l-4 border-primary">
              <h3 className="text-sm font-medium text-foreground mb-2">
                Vista Previa
              </h3>
              <div className="bg-card rounded-lg p-4 shadow-sm border border-card-border">
                <div className="flex items-start space-x-4">
                  {/* Profile Image Preview */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-muted overflow-hidden">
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
                          <User className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-medium text-foreground truncate">
                          Dr. {firstName || "Nombre"} {lastName || "Apellido"}
                        </h4>
                        <div className="text-sm text-muted-foreground mt-1 space-y-1">
                          {dni && (
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-muted-foreground mr-2" />
                              <span>DNI: {dni}</span>
                            </div>
                          )}
                          {cmp && (
                            <div className="flex items-center">
                              <Stethoscope className="w-4 h-4 text-muted-foreground mr-2" />
                              <span>CMP: {cmp}</span>
                            </div>
                          )}
                          {selectedSpecialty && (
                            <div className="text-sm text-primary font-medium">
                              {selectedSpecialty.name}
                            </div>
                          )}
                          {selectedClinic && (
                            <div className="flex items-center">
                              <Building2 className="w-4 h-4 text-muted-foreground mr-2" />
                              <span className="truncate">
                                {selectedClinic.name}
                              </span>
                            </div>
                          )}
                          {email && (
                            <div className="flex items-center">
                              <Mail className="w-4 h-4 text-muted-foreground mr-2" />
                              <span className="truncate">{email}</span>
                            </div>
                          )}
                          {phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 text-muted-foreground mr-2" />
                              <span>{phone}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground mt-2">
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
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            isActive
                              ? "bg-success/15 text-success"
                              : "bg-error/15 text-error"
                          }`}
                        >
                          {isActive ? "Activo" : "Inactivo"}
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
        <div className="px-6 py-4 bg-card border-t border-border rounded-b-lg">
          <div className="flex items-center justify-between">
            <Link
              href="/admin/doctors"
              className="px-4 py-2 text-sm font-medium text-foreground bg-background border border-input rounded-lg hover:bg-muted focus:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 transition-colors"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={!isValid || isCreating || isUploadingImage}
              className={`inline-flex items-center px-6 py-2 text-sm font-medium rounded-lg transition-all ${
                isValid && !isCreating && !isUploadingImage
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
            >
              {isUploadingImage ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                  Subiendo imagen...
                </>
              ) : isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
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
      <div className="bg-info/15 border border-info/30 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-info/10 rounded-lg mr-3">
            <AlertCircle className="w-5 h-5 text-info" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground mb-1">
              Consejos para registrar doctores
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• El DNI debe ser válido y único en el sistema</li>
              <li>• El CMP debe ser válido y único en el sistema</li>
              <li>
                • Verifica que el email sea correcto para el acceso al sistema
              </li>
              <li>• La foto de perfil debe ser menor a 2MB (JPG, PNG o GIF)</li>
              <li>
                • Los años de experiencia y precio de consulta son opcionales
              </li>
              <li>
                • Una vez registrado, el doctor podrá configurar sus horarios
              </li>
              <li>
                • Puedes crear el doctor como inactivo y activarlo después
              </li>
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
            <p className="text-muted-foreground">
              Cargando formulario de nuevo doctor...
            </p>
          </div>
        </div>
      }
    >
      <NewDoctorPageContent />
    </Suspense>
  );
}
