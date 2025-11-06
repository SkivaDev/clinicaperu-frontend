import React from "react";
import { User, Mail, Phone, Calendar, MapPin, Edit } from "lucide-react";
import { PatientDetail } from "@/types/patient";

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
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-shrink-0">
            {patient.profileImage ? (
              <img
                src={patient.profileImage}
                alt={`${patient.firstName} ${patient.lastName}`}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-10 w-10 text-blue-600" />
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {patient.firstName} {patient.lastName}
            </h2>
            <p className="text-sm text-gray-500">DNI: {patient.dni}</p>
            <div className="mt-2">
              <button
                onClick={onToggleStatus}
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                  patient.isActive
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {patient.isActive ? "Activo" : "Inactivo"}
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={onEdit}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors"
        >
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm font-medium text-gray-900">{patient.email}</p>
            </div>
          </div>

          {patient.phone && (
            <div className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Teléfono</p>
                <p className="text-sm font-medium text-gray-900">{patient.phone}</p>
              </div>
            </div>
          )}

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Fecha de Nacimiento</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(patient.dayOfBirth)} ({patient.age} años)
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Género</p>
              <p className="text-sm font-medium text-gray-900">
                {getGenderLabel(patient.gender)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Fecha de Registro</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(patient.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Última Actualización</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(patient.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
