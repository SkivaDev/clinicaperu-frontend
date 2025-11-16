import React from "react";
import Link from "next/link";
import { Edit, Trash2, Eye, User, Mail, Phone, Calendar } from "lucide-react";
import { PatientListItem } from "@/types/patient";
import { getCdnUrl } from "@/lib/cdn";
import Image from "next/image";

interface PatientTableProps {
  patients: PatientListItem[];
  onDelete: (patient: PatientListItem) => void;
  onEdit: (patient: PatientListItem) => void;
  onToggleStatus: (patient: PatientListItem) => void;
}

export const PatientTable: React.FC<PatientTableProps> = ({
  patients,
  onDelete,
  onEdit,
  onToggleStatus,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getGenderLabel = (gender: "MALE" | "FEMALE") => {
    return gender === "MALE" ? "Masculino" : "Femenino";
  };


  if (patients.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="text-center py-12">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-sm font-medium text-gray-900">
            No se encontraron pacientes
          </h3>
          <p className="text-sm text-gray-500">
            Intenta ajustar los filtros de búsqueda
          </p>
        </div>
      </div>
    );
  }

  return (
<div className="rounded-lg shadow overflow-hidden border border-card-border">
  <div className="overflow-x-auto">
    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
      <thead className="bg-table-head-bg text-left text-xs text-muted-foreground uppercase font-medium">
        <tr>
          <th className="px-6 py-4 tracking-wider">
            Paciente
          </th>
          <th className="px-6 py-4 tracking-wider">
            DNI
          </th>
          <th className="px-6 py-4 tracking-wider">
            Contacto
          </th>
          <th className="px-6 py-4 tracking-wider">
            Edad
          </th>
          <th className="px-6 py-4 tracking-wider">
            Citas
          </th>
          <th className="px-6 py-4 tracking-wider">
            Última Cita
          </th>
          <th className="px-6 py-4 tracking-wider">
            Estado
          </th>
          <th className="px-6 py-4 text-right tracking-wider">
            Acciones
          </th>
        </tr>
      </thead>
      <tbody className="bg-white dark:bg-[#131619] divide-y divide-gray-200 dark:divide-gray-700">
        {patients.map((patient, index) => (
          <tr
            key={patient.id}
            className={`hover:bg-gray-50 dark:hover:bg-[#252a2e] transition-colors ${
              index % 2 === 0 ? 'dark:bg-[#131619]' : 'dark:bg-[#1C2023]'
            } ${!patient.isActive ? "opacity-60" : ""}`}
          >
            <td className="px-6 py-4">
              <div className="flex items-center">
                <div className="flex-shrink-0 h-10 w-10">
                  {patient.profileImage ? (
                    <Image
                      src={getCdnUrl(patient.profileImage)}
                      alt={patient.fullName}
                      width={48}
                      height={48}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                  )}
                </div>
                <div className="ml-4">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {patient.fullName}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {getGenderLabel(patient.gender)}
                  </div>
                </div>
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm text-gray-900 dark:text-gray-100">{patient.dni}</div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm space-y-1">
                <div className="flex items-center">
                  <Mail className="w-3 h-3 text-gray-400 dark:text-gray-500 mr-2" />
                  <span className="text-gray-900 dark:text-gray-100 truncate max-w-xs">
                    {patient.email}
                  </span>
                </div>
                {patient.phone && (
                  <div className="flex items-center">
                    <Phone className="w-3 h-3 text-gray-400 dark:text-gray-500 mr-2" />
                    <span className="text-gray-900 dark:text-gray-100">{patient.phone}</span>
                  </div>
                )}
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm text-gray-900 dark:text-gray-100">{patient.age} años</div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Total:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {patient.statistics.totalAppointments}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Atendidas:</span>
                  <span className="font-medium text-green-600 dark:text-green-400">
                    {patient.statistics.attendedAppointments}
                  </span>
                </div>
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm text-gray-900 dark:text-gray-100">
                {patient.statistics.lastAppointmentDate ? (
                  <div className="flex items-center">
                    <Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500 mr-2" />
                    {formatDate(patient.statistics.lastAppointmentDate)}
                  </div>
                ) : (
                  <span className="text-gray-400 dark:text-gray-500">Sin citas</span>
                )}
              </div>
            </td>
            <td className="px-6 py-4">
              <button
                onClick={() => onToggleStatus(patient)}
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  patient.isActive
                    ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800"
                    : "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800"
                } transition-colors`}
              >
                {patient.isActive ? "Activo" : "Inactivo"}
              </button>
            </td>
            <td className="px-6 py-4 text-right">
              <div className="flex items-center justify-end space-x-2">
                <Link href={`/admin/patients/${patient.id}`}>
                  <button
                    className="p-2 text-green-600 hover:text-green-900 hover:bg-green-100 dark:text-green-400 dark:hover:text-green-300 dark:hover:bg-green-950 rounded-lg transition-colors"
                    title="Ver detalle"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </Link>
                <button
                  onClick={() => onEdit(patient)}
                  className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950 rounded-lg transition-colors"
                  title="Editar paciente"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(patient)}
                  className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Desactivar paciente"
                  disabled={!patient.isActive}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  {patients.length === 0 && (
    <div className="text-center py-12 bg-white dark:bg-[#131619]">
      <User className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
      <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
        No se encontraron pacientes
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Comienza registrando tu primer paciente
      </p>
    </div>
  )}
</div>
  );
};
