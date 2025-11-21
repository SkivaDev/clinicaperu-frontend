"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

const activities = [
  {
    user: "Maria Garcia",
    action: "reservó una cita con",
    target: "Dr. Juan Perez",
    time: "Hace 2 min",
    avatar: "/avatars/01.png",
    initials: "MG",
  },
  {
    user: "Carlos Rodriguez",
    action: "se registró como nuevo paciente",
    target: "",
    time: "Hace 15 min",
    avatar: "/avatars/02.png",
    initials: "CR",
  },
  {
    user: "Ana Martinez",
    action: "actualizó su perfil médico",
    target: "",
    time: "Hace 1 hora",
    avatar: "/avatars/03.png",
    initials: "AM",
  },
  {
    user: "Dr. Juan Perez",
    action: "completó el reporte de",
    target: "Consulta General",
    time: "Hace 2 horas",
    avatar: "/avatars/04.png",
    initials: "JP",
  },
  {
    user: "Sistema",
    action: "generó el reporte mensual de",
    target: "Ingresos",
    time: "Hace 5 horas",
    avatar: "",
    initials: "SYS",
  },
];

export function RecentActivity() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="col-span-3"
    >
      <Card className="h-full border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Actividad Reciente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {activities.map((activity, index) => (
              <div key={index} className="flex items-center">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={activity.avatar} alt={activity.user} />
                  <AvatarFallback>{activity.initials}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {activity.user}{" "}
                    <span className="text-muted-foreground font-normal">
                      {activity.action}
                    </span>{" "}
                    {activity.target}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
