import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User } from "@/types/auth";
import { ChevronRight } from "lucide-react";
import { getCdnUrl } from "@/lib/cdn";

interface RecentPatientsProps {
  patients: User[];
}

export const RecentPatients: React.FC<RecentPatientsProps> = ({ patients }) => {
  return (
    <Card className="col-span-1 border-none shadow-md h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-bold">Pacientes Recientes</CardTitle>
        <Button variant="ghost" size="sm" className="text-blue-600">
          Ver todos
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {patients.map((patient) => (
            <div
              key={patient.id}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-white dark:border-gray-900 shadow-sm">
                  {patient.profileImage ? (
                    <AvatarImage src={getCdnUrl(patient.profileImage)} />
                  ) : (
                    <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
                      {patient.firstName.charAt(0)}
                      {patient.lastName.charAt(0)}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <p className="text-sm font-medium leading-none group-hover:text-blue-600 transition-colors">
                    {patient.firstName} {patient.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {patient.email}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
