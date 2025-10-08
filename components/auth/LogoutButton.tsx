"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button"; // Si usas shadcn/ui
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

export const LogoutButton = () => {
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Button
      variant="destructive"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="flex items-center gap-2 px-4 py-2 rounded-xl shadow-md transition hover:bg-red-600"
    >
      <LogOut size={18} />
      {isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
    </Button>
  );
};
