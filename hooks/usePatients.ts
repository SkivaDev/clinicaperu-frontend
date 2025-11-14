import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { patientsApi } from "@/lib/api/patients";
import type {
  CreatePatientInput,
  UpdatePatientInput,
  CanDeactivatePatientResponse,
} from "@/types/patient";
import { toast } from "sonner";

const PATIENTS_KEY = ["patients"] as const;

export const usePatients = () => {
  return useQuery({
    queryKey: PATIENTS_KEY,
    queryFn: patientsApi.getAll,
  });
};

export const usePatient = (id: string) => {
  return useQuery({
    queryKey: [...PATIENTS_KEY, id],
    queryFn: () => patientsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePatientInput) => patientsApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
      toast.success("Paciente creado exitosamente");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Error al crear paciente");
    },
  });
};

export const useUpdatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePatientInput }) =>
      patientsApi.update(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
      queryClient.invalidateQueries({ queryKey: [...PATIENTS_KEY, variables.id] });
      toast.success("Paciente actualizado exitosamente");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Error al actualizar paciente");
    },
  });
};

export const useDeletePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
      toast.success("Paciente desactivado exitosamente");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Error al desactivar paciente");
    },
  });
};

export const useDeactivatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => patientsApi.deactivate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: PATIENTS_KEY });
      queryClient.invalidateQueries({ queryKey: [...PATIENTS_KEY, id] });
      toast.success("Paciente desactivado exitosamente");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message ||
        error?.message ||
        "Error al desactivar paciente";
      toast.error(message);
    },
  });
};

interface UsePatientCanDeactivateOptions {
  enabled?: boolean;
}

export const usePatientCanDeactivate = (
  id: string | undefined,
  options?: UsePatientCanDeactivateOptions,
) => {
  return useQuery({
    queryKey: [...PATIENTS_KEY, id ?? "unknown", "can-deactivate"],
    queryFn: async (): Promise<CanDeactivatePatientResponse> => {
      if (!id) {
        throw new Error("No se pudo determinar el paciente para validar la desactivación.");
      }
      return patientsApi.canDeactivate(id);
    },
    enabled: Boolean(options?.enabled && id),
    staleTime: 60 * 1000,
    retry: false,
  });
};
