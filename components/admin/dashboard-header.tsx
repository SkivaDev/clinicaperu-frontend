import { Calendar } from "lucide-react";
import { useEffect, useState } from "react";

export function DashboardHeader() {
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("es-PE", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <h1 className="font-sans text-3xl font-bold tracking-tight text-foreground">
        Dashboard
      </h1>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Calendar className="h-4 w-4" />
        <span className="capitalize">{today}</span>
      </div>
    </div>
  );
}
