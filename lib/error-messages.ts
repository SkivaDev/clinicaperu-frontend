/**
 * Mapea errores del backend a mensajes amigables para el usuario
 */
export function getFriendlyErrorMessage(error: any): string {
  // Extraer mensaje del error
  const errorMessage = error?.response?.data?.message || error?.message || '';

  // Mapear mensajes comunes del backend
  const errorMap: Record<string, string> = {
    // Horarios
    'Schedule not found': 'No se encontró el horario especificado',
    'Schedule does not belong to this doctor': 'Este horario no pertenece al doctor indicado',
    'Schedule is already inactive': 'El horario ya estaba desactivado',
    'No se puede actualizar un horario que ya tiene slots generados': 
      'No puedes editar este horario porque ya tiene citas generadas. Desactívalo y crea uno nuevo.',
    'El horario se solapa con un horario existente': 
      'Este horario se superpone con otro horario que ya tienes configurado. Ajusta las horas para evitar conflictos.',
    'No se pueden crear más de': 
      'Has alcanzado el límite de horarios por día. Elimina uno existente o edita los actuales.',
    'No puedes desactivar este horario porque tienes':
      'No puedes desactivar este horario porque tienes citas reservadas en las próximas 24 horas. Por favor, espera o reagenda estas citas primero.',
    'No puedes editar este horario porque tienes':
      'No puedes editar este horario porque tienes citas reservadas en las próximas 24 horas. Por favor, espera o reagenda estas citas primero.',
    'Cannot edit an inactive schedule':
      'No puedes editar un horario inactivo. Reactívalo primero o crea uno nuevo.',
    'La hora de inicio debe ser menor que la hora de fin': 
      'La hora de inicio debe ser anterior a la hora de fin',
    'La duración del slot es mayor que el rango de tiempo disponible': 
      'La duración de cada cita no puede ser mayor al tiempo total del horario',
    'effectiveFrom debe ser menor que effectiveTo': 
      'La fecha de inicio debe ser anterior a la fecha de finalización',
    
    // Doctor
    'Doctor no encontrado': 'No se encontró el doctor especificado',
    
    // Autenticación
    'No hay token de autenticación': 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
    'Token inválido': 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
    'No autorizado': 'No tienes permisos para realizar esta acción',
    
    // Generales
    'Network Error': 'Error de conexión. Verifica tu conexión a internet.',
    'Internal Server Error': 'Ocurrió un error en el servidor. Inténtalo de nuevo más tarde.',
  };

  // Buscar coincidencia en el mapa
  for (const [key, friendlyMsg] of Object.entries(errorMap)) {
    if (errorMessage.includes(key)) {
      return friendlyMsg;
    }
  }

  // Si no hay coincidencia, retornar mensaje genérico
  if (errorMessage) {
    return errorMessage;
  }

  return 'Ocurrió un error inesperado. Por favor, inténtalo de nuevo.';
}

/**
 * Extrae advertencias del resultado de una operación
 */
export function extractWarnings(result: any): string[] {
  return result?.warnings || result?.data?.warnings || [];
}
