// // components/admin/specialties/DeactivateConfirmModal.tsx
// 'use client';

// import { AlertTriangle, XCircle, X } from 'lucide-react';
// import { CanDeactivateResponse } from '@/types/specialty';

// interface DeactivateConfirmModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onConfirm: () => void;
//   specialtyName: string;
//   validationData?: CanDeactivateResponse;
//   isLoading?: boolean;
// }

// export default function DeactivateConfirmModal({
//   isOpen,
//   onClose,
//   onConfirm,
//   specialtyName,
//   validationData,
//   isLoading,
// }: DeactivateConfirmModalProps) {
//   if (!isOpen) return null;

//   const canDeactivate = validationData?.canDeactivate ?? true;

//   return (
//     <div className="fixed inset-0 z-50 overflow-y-auto">
//       <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
//         {/* Background overlay */}
//         <div
//           className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
//           onClick={onClose}
//         />

//         {/* Modal panel */}
//         <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
//           <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
//             <div className="sm:flex sm:items-start">
//               <div
//                 className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${
//                   canDeactivate ? 'bg-amber-100' : 'bg-red-100'
//                 } sm:mx-0 sm:h-10 sm:w-10`}
//               >
//                 {canDeactivate ? (
//                   <AlertTriangle className="h-6 w-6 text-amber-600" />
//                 ) : (
//                   <XCircle className="h-6 w-6 text-red-600" />
//                 )}
//               </div>
//               <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left flex-1">
//                 <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">
//                   {canDeactivate ? 'Confirmar Desactivación' : 'No se Puede Desactivar'}
//                 </h3>
//                 <div className="mt-2">
//                   {canDeactivate ? (
//                     <>
//                       <p className="text-sm text-gray-500 mb-3">
//                         ¿Estás seguro de que deseas desactivar la especialidad{' '}
//                         <strong className="text-gray-900">{specialtyName}</strong>?
//                       </p>
//                       <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
//                         <p className="text-sm text-amber-800">
//                           Esta acción hará que la especialidad no esté disponible para nuevas asignaciones.
//                         </p>
//                       </div>
//                       {validationData?.warnings && validationData.warnings.length > 0 && (
//                         <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
//                           <p className="text-xs font-medium text-blue-900 mb-1">Advertencias:</p>
//                           <ul className="text-xs text-blue-700 space-y-1">
//                             {validationData.warnings.map((warning, idx) => (
//                               <li key={idx}>• {warning}</li>
//                             ))}
//                           </ul>
//                         </div>
//                       )}
//                     </>
//                   ) : (
//                     <>
//                       <p className="text-sm text-gray-500 mb-3">
//                         No se puede desactivar{' '}
//                         <strong className="text-gray-900">{specialtyName}</strong>{' '}
//                         por las siguientes razones:
//                       </p>
//                       <div className="bg-red-50 border border-red-200 rounded-lg p-3">
//                         <ul className="text-sm text-red-700 space-y-1">
//                           {validationData?.reasons.map((reason, idx) => (
//                             <li key={idx} className="flex items-start">
//                               <span className="mr-2">•</span>
//                               <span>{reason}</span>
//                             </li>
//                           ))}
//                         </ul>
//                       </div>
//                       {validationData?.metadata && (
//                         <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
//                           <p className="text-xs font-medium text-blue-900 mb-1">Detalles:</p>
//                           <div className="grid grid-cols-3 gap-2 text-xs text-blue-800">
//                             <div>
//                               <strong>Doctores:</strong> {validationData.metadata.totalDoctors}
//                             </div>
//                             <div>
//                               <strong>Activos:</strong> {validationData.metadata.activeDoctors}
//                             </div>
//                             <div>
//                               <strong>Citas:</strong> {validationData.metadata.upcomingAppointments}
//                             </div>
//                           </div>
//                         </div>
//                       )}
//                     </>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//           <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
//             {canDeactivate ? (
//               <>
//                 <button
//                   type="button"
//                   onClick={onConfirm}
//                   disabled={isLoading}
//                   className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-amber-600 text-base font-medium text-white hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   {isLoading ? 'Desactivando...' : 'Sí, Desactivar'}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={onClose}
//                   disabled={isLoading}
//                   className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
//                 >
//                   Cancelar
//                 </button>
//               </>
//             ) : (
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:w-auto sm:text-sm"
//               >
//                 Entendido
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }