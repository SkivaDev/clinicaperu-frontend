import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, Calendar } from "lucide-react";
import { User } from "@/types/auth";

interface DashboardHeaderProps {
  user: User;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user }) => {
  const [currentDate, setCurrentDate] = React.useState("");

  React.useEffect(() => {
    setCurrentDate(
      new Date().toLocaleDateString("es-PE", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          Hola, Dr. {user.lastName}
        </h1>
        <p className="text-muted-foreground mt-1 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {currentDate.charAt(0).toUpperCase() + currentDate.slice(1)}
        </p>
      </div>
      <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all hover:scale-105">
        <Plus className="mr-2 h-4 w-4" />
        Nueva Cita
      </Button>
    </div>
  );
};
