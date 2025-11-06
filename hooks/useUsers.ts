import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { User } from "@/types/auth";

const BASE_KEY = "users";

export const useUsers = () => {
    const queryClient = useQueryClient();
    
    /* ----------- GET ALL ----------- */
    const usersQuery = useQuery({
        queryKey: [BASE_KEY],
        queryFn: async (): Promise<User[]> => {
            const { data } = await apiClient.get("/admin/users");
            return data.data.users; // { statusCode, message, data: { adminInfo: {}, total: number, users: User[] } }
        },
        staleTime: 5 * 60 * 1000,
    });

    return {
        // Queries
        users: usersQuery.data ?? [],
        isLoading: usersQuery.isLoading,
        isError: usersQuery.isError,
        error: usersQuery.error,
    }
}
