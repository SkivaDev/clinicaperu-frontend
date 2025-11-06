import React from "react";
import { AlertCircle } from "lucide-react";
import { PatientListItem } from "@/types/patient";
import { useDeletePatient } from "@/hooks/usePatients";

interface DeletePatientDialogProps {
  open: boolean;
  onClose: () => void;
  patient: PatientListItem | null;
}

export const DeletePatientDialog: React.FC<DeletePatientDialogProps> = ({
  open,
  onClose,
  patient,
}) => {
  const deletePatient = useDeletePatient();

  const handleDelete = async () => {
    if (!patient) return;

    deletePatient.mutate(patient.id, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  if (!open || !patient) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <div className="mt-4 text-center">
            <h3 className="text-lg font-medium text-gray-900">
              ¿Desactivar paciente?
            </h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-sm text-gray-500">
                El paciente <strong>{patient.fullName}</strong> será desactivado.
                No podrá iniciar sesión pero su historial se mantendrá.
              </p>
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-left">
                <p className="text-xs text-gray-600">
                  <span className="font-medium">DNI:</span> {patient.dni}
                </p>
                <p className="text-xs text-gray-600">
                  <span className="font-medium">Email:</span> {patient.email}
                </p>
                <p className="text-xs text-gray-600">
                  <span className="font-medium">Total de citas:</span>{" "}
                  {patient.statistics.totalAppointments}
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-center space-x-4 mt-6">
            <button
              onClick={onClose}
              disabled={deletePatient.isPending}
              className="px-4 py-2 bg-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-400 focus:ring-4 focus:ring-gray-200 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              disabled={deletePatient.isPending}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 focus:ring-4 focus:ring-red-300 transition-colors disabled:opacity-50 flex items-center"
            >
              {deletePatient.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Desactivando...
                </>
              ) : (
                "Sí, desactivar"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
