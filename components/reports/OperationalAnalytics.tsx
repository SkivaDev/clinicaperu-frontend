"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { motion } from "framer-motion";

// Mock Data for Heatmap (simplified as a grid)
const heatmapData = [
  { hour: "08:00", mon: 80, tue: 60, wed: 90, thu: 70, fri: 85, sat: 95 },
  { hour: "09:00", mon: 90, tue: 80, wed: 85, thu: 90, fri: 95, sat: 100 },
  { hour: "10:00", mon: 100, tue: 90, wed: 95, thu: 85, fri: 90, sat: 90 },
  { hour: "11:00", mon: 70, tue: 60, wed: 75, thu: 80, fri: 70, sat: 85 },
  { hour: "12:00", mon: 50, tue: 40, wed: 55, thu: 60, fri: 50, sat: 60 },
  { hour: "14:00", mon: 85, tue: 75, wed: 80, thu: 85, fri: 90, sat: 80 },
  { hour: "15:00", mon: 95, tue: 85, wed: 90, thu: 95, fri: 85, sat: 75 },
  { hour: "16:00", mon: 80, tue: 70, wed: 75, thu: 80, fri: 75, sat: 60 },
];

// Mock Data for Funnel
const funnelData = [
  { stage: "Pendientes", count: 1200, fill: "var(--primary)" },
  { stage: "Confirmadas", count: 980, fill: "var(--info)" },
  { stage: "Asistieron", count: 850, fill: "var(--success)" },
  { stage: "Completadas", count: 845, fill: "var(--success)" },
];

// Mock Data for Cancellations
const cancellationData = [
  { day: "Lun", count: 12 },
  { day: "Mar", count: 8 },
  { day: "Mie", count: 15 },
  { day: "Jue", count: 5 },
  { day: "Vie", count: 10 },
  { day: "Sab", count: 18 },
];

export function OperationalAnalytics() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      {/* Heatmap Simulation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="col-span-4"
      >
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-lg">
              Horarios Más Demandados (Calor)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full flex flex-col justify-between text-xs">
              {/* Simple CSS Grid Heatmap for visual effect since Recharts doesn't have a native Heatmap */}
              <div className="grid grid-cols-7 gap-1 h-full">
                <div className="col-span-1 font-bold text-muted-foreground flex items-center justify-center">
                  Hora
                </div>
                {["Lun", "Mar", "Mie", "Jue", "Vie", "Sab"].map((d) => (
                  <div
                    key={d}
                    className="col-span-1 font-bold text-muted-foreground flex items-center justify-center"
                  >
                    {d}
                  </div>
                ))}

                {heatmapData.map((row, i) => (
                  <>
                    <div className="flex items-center justify-center font-medium text-muted-foreground">
                      {row.hour}
                    </div>
                    {[row.mon, row.tue, row.wed, row.thu, row.fri, row.sat].map(
                      (val, j) => (
                        <div
                          key={j}
                          className="rounded-sm flex items-center justify-center text-[10px] text-white transition-all hover:scale-105 cursor-pointer"
                          style={{
                            backgroundColor: `oklch(0.511 0.262 276.966 / ${
                              val / 100
                            })`, // Using primary color with opacity
                            color: val > 50 ? "white" : "black",
                          }}
                          title={`${val}% Ocupación`}
                        >
                          {val}%
                        </div>
                      )
                    )}
                  </>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Funnel Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="col-span-3"
      >
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="text-lg">Conversión de Citas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={funnelData}
                  margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="stage"
                    type="category"
                    width={80}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={40}>
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Cancellation Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="col-span-7"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Tendencia de Cancelaciones (Semanal)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cancellationData}>
                  <defs>
                    <linearGradient
                      id="colorCancel"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="var(--error)"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--error)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="var(--error)"
                    fillOpacity={1}
                    fill="url(#colorCancel)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
