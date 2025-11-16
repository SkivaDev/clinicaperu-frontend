"use client"

import { Card } from "@/components/ui/card"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

const chartData = [
  { date: "Lun", citas: 45, confirmadas: 38 },
  { date: "Mar", citas: 52, confirmadas: 45 },
  { date: "Mié", citas: 48, confirmadas: 42 },
  { date: "Jue", citas: 61, confirmadas: 55 },
  { date: "Vie", citas: 58, confirmadas: 51 },
  { date: "Sáb", citas: 35, confirmadas: 30 },
  { date: "Dom", citas: 28, confirmadas: 24 },
]

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: { dataKey: string; value: number }[]
  label?: string
}) => {
  if (!active || !payload || payload.length === 0) return null

  const citas = payload.find((p) => p.dataKey === "citas")?.value
  const confirmadas = payload.find((p) => p.dataKey === "confirmadas")?.value

  return (
    <div className="rounded-md border bg-background px-3 py-2 text-xs shadow-sm">
      <p className="font-medium text-foreground mb-1">{label}</p>
      {citas !== undefined && (
        <p className="text-muted-foreground">
          Total citas: <span className="font-semibold text-foreground">{citas}</span>
        </p>
      )}
      {confirmadas !== undefined && (
        <p className="text-muted-foreground">
          Confirmadas: <span className="font-semibold text-foreground">{confirmadas}</span>
        </p>
      )}
    </div>
  )
}

export function AppointmentChart() {
  return (
    <Card className="p-6">
      <div className="mb-6">
        <h3 className="font-sans text-lg font-semibold text-foreground">Citas de la Semana</h3>
        <p className="text-sm text-muted-foreground">Resumen de citas programadas y confirmadas</p>
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="citas"
              stroke="hsl(var(--chart-1))"
              fill="hsl(var(--chart-1))"
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="confirmadas"
              stroke="hsl(var(--chart-2))"
              fill="hsl(var(--chart-2))"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
