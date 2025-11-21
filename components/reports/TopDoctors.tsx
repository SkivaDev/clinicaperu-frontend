"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useTopDoctors } from "@/hooks/useReports";
import { getCdnUrl } from "@/lib/cdn";
import { AppliedFilters } from "@/types/reports";

interface TopDoctorsProps {
  filters?: AppliedFilters;
}

export function TopDoctors({ filters }: TopDoctorsProps) {
  const { data, isLoading } = useTopDoctors(filters);

  if (isLoading || !data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="col-span-4"
      >
        <Card className="h-full border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Doctores Destacados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-lg bg-muted animate-pulse"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="col-span-4"
    >
      <Card className="h-full border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Doctores Destacados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {data.doctors.map((doctor, index) => (
              <div
                key={doctor.id}
                className="flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <Avatar>
                    {doctor.profileImage ? (
                      <AvatarImage src={getCdnUrl(doctor.profileImage || "")} />
                    ) : (
                      <AvatarFallback>{doctor.initials}</AvatarFallback>
                    )}
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium leading-none">
                      {doctor.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {doctor.specialty}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {doctor.patientsCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Pacientes</p>
                  </div>
                  <div className="flex items-center text-amber-500">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="ml-1 text-sm font-medium text-foreground">
                      {doctor.rating}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
