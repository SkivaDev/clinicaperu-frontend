"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface StatusComparisonChartProps {
  attended: number;
  cancelled: number;
  noShows: number;
}

export function StatusComparisonChart({ attended, cancelled, noShows }: StatusComparisonChartProps) {
  const data = [
    {
      name: "Este Mes",
      Atendidas: attended,
      Canceladas: cancelled,
      "No Shows": noShows,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estado de Citas</CardTitle>
        <CardDescription>Comparación del mes actual</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid 
                strokeDasharray="3 3" 
                className="stroke-muted" 
              />
              <XAxis
                dataKey="name"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Legend />
              <Bar 
                dataKey="Atendidas" 
                fill="hsl(142, 76%, 36%)" 
                radius={[8, 8, 0, 0]}
              />
              <Bar 
                dataKey="Canceladas" 
                fill="hsl(48, 96%, 53%)" 
                radius={[8, 8, 0, 0]}
              />
              <Bar 
                dataKey="No Shows" 
                fill="hsl(0, 84%, 60%)" 
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
