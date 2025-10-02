"use client"

import { Card } from "@/components/ui/card"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { date: "Lun", citas: 45, confirmadas: 38 },
  { date: "Mar", citas: 52, confirmadas: 45 },
  { date: "Mié", citas: 48, confirmadas: 42 },
  { date: "Jue", citas: 61, confirmadas: 55 },
  { date: "Vie", citas: 58, confirmadas: 51 },
  { date: "Sáb", citas: 35, confirmadas: 30 },
  { date: "Dom", citas: 28, confirmadas: 24 },
]

const chartConfig = {
  citas: {
    label: "Total Citas",
    color: "hsl(var(--chart-1))",
  },
  confirmadas: {
    label: "Confirmadas",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export function AppointmentChart() {
  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="font-sans text-lg font-semibold text-foreground">Citas de la Semana</h3>
        <p className="text-sm text-muted-foreground">Resumen de citas programadas y confirmadas</p>
      </div>
      <ChartContainer config={chartConfig} className="h-[300px] w-full">
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            type="monotone"
            dataKey="citas"
            stroke="var(--color-citas)"
            fill="var(--color-citas)"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="confirmadas"
            stroke="var(--color-confirmadas)"
            fill="var(--color-confirmadas)"
            fillOpacity={0.2}
            strokeWidth={2}
          />
        </AreaChart>
      </ChartContainer>
    </Card>
  )
}
