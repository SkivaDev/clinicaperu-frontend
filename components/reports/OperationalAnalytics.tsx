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
import { Fragment } from "react";
import { useOperationalAnalytics } from "@/hooks/useReports";
import { AppliedFilters } from "@/types/reports";

interface OperationalAnalyticsProps {
  filters?: AppliedFilters;
}

export function OperationalAnalytics({ filters }: OperationalAnalyticsProps) {
  const { data, isLoading } = useOperationalAnalytics(filters);

  if (isLoading || !data) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 h-[400px] rounded-lg bg-muted animate-pulse" />
        <div className="col-span-3 h-[400px] rounded-lg bg-muted animate-pulse" />
        <div className="col-span-7 h-[300px] rounded-lg bg-muted animate-pulse" />
      </div>
    );
  }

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

                {data.heatmap.map((row, i) => (
                  <Fragment key={i}>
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
                  </Fragment>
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
                  data={data.funnel}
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
                    {data.funnel.map((entry, index) => (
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
                <AreaChart data={data.cancellations}>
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
