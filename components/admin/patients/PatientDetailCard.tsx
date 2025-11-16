import React from "react";
import { User, Mail, Phone, Calendar, MapPin, Edit } from "lucide-react";
import { PatientDetail } from "@/types/patient";
import { getCdnUrl } from "@/lib/cdn";
import Image from "next/image";

interface PatientDetailCardProps {
  patient: PatientDetail;
  onEdit: () => void;
  onToggleStatus: () => void;
}

export const PatientDetailCard: React.FC<PatientDetailCardProps> = ({
  patient,
  onEdit,
  onToggleStatus,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getGenderLabel = (gender: "MALE" | "FEMALE") => {
    return gender === "MALE" ? "Masculino" : "Femenino";
  };

  return (
    <div className="bg-white dark:bg-[#131619] border border-gray-200 dark:border-gray-700 rounded-lg shadow p-6">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            {patient.profileImage ? (
              <Image
                src={getCdnUrl(patient.profileImage)}
                alt={`${patient.firstName} ${patient.lastName}`}
                width={48}
                height={48}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="h-20 w-20 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <User className="h-10 w-10 text-blue-600 dark:text-blue-400" />
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {patient.firstName} {patient.lastName}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">DNI: {patient.dni}</p>
            <div className="mt-2">
              <button
                onClick={onToggleStatus}
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  patient.isActive
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                }`}
              >
                {patient.isActive ? "Activo" : "Inactivo"}
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={onEdit}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus:ring-blue-400/40 transition-colors"
        >
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Mail className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{patient.email}</p>
            </div>
          </div>

          {patient.phone && (
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Teléfono</p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{patient.phone}</p>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Fecha de Nacimiento</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {formatDate(patient.dayOfBirth)} ({patient.age} años)
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <User className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Género</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {getGenderLabel(patient.gender)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Fecha de Registro</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {formatDate(patient.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Última Actualización</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {formatDate(patient.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
