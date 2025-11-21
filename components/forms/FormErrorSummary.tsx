import React from 'react';
import { FieldErrors } from 'react-hook-form';
import { AlertCircle, XCircle } from 'lucide-react';

interface FormErrorSummaryProps {
  errors: FieldErrors;
  className?: string;
}

export const FormErrorSummary: React.FC<FormErrorSummaryProps> = ({ errors, className = '' }) => {
  const errorEntries = Object.entries(errors);

  if (errorEntries.length === 0) {
    return null;
  }

  const getErrorMessage = (error: any): string => {
    if (typeof error?.message === 'string') {
      return error.message;
    }
    if (error?.type === 'required') {
      return 'Este campo es requerido';
    }
    return 'Campo inválido';
  };

  const getFieldLabel = (fieldName: string): string => {
    const labels: Record<string, string> = {
      dni: 'DNI',
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Email',
      phone: 'Teléfono',
      dayOfBirth: 'Fecha de Nacimiento',
      gender: 'Género',
      cmp: 'CMP',
      yearsOfExperience: 'Años de Experiencia',
      consultationPrice: 'Precio de Consulta',
      specialtyId: 'Especialidad',
      clinicId: 'Clínica',
      password: 'Contraseña',
      confirmPassword: 'Confirmar Contraseña',
      profileImage: 'Imagen de Perfil',
      isActive: 'Estado',
    };
    return labels[fieldName] || fieldName;
  };

  return (
    <div className={`bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800/40 rounded-lg p-4 ${className}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0 p-2 bg-red-100 dark:bg-red-900/40 rounded-lg mr-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-900 dark:text-red-200 mb-2">
            {errorEntries.length === 1 
              ? 'Hay un error en el formulario' 
              : `Hay ${errorEntries.length} errores en el formulario`}
          </h3>
          <ul className="space-y-2">
            {errorEntries.map(([fieldName, error]) => (
              <li key={fieldName} className="flex items-start text-sm text-red-800 dark:text-red-200">
                <XCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium">{getFieldLabel(fieldName)}:</span>{' '}
                  <span>{getErrorMessage(error)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
