import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export interface GasDataPoint {
  time: string;
  gas: number;
}

interface GasLevelChartProps {
  data?: GasDataPoint[];
  large?: boolean;
}

export const GasLevelChart = ({ data, large }: GasLevelChartProps) => {
  const chartData = data && data.length > 0 ? data : [];
  const hasLiveData = chartData.length > 0;

  // Auto-scale Y axis
  const gasValues = chartData.map(d => d.gas);
  const minGas = Math.max(0, Math.floor(Math.min(...gasValues) - 10));
  const maxGas = Math.ceil(Math.max(...gasValues) + 10);

  return (
    <Card className="border-2 border-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span>💨 Gas Resistance (BME688)</span>
          {hasLiveData && (
            <span className="text-xs font-normal text-teal-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
              Live
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasLiveData ? (
          <div className="flex items-center justify-center h-[300px] text-gray-400 text-sm">
            Waiting for live gas sensor data from Raspberry Pi...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={large ? 320 : 300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gasGradientLive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis
                dataKey="time"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                domain={[minGas, maxGas]}
                tickLine={false}
                unit=" kΩ"
                width={65}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
                formatter={(value: number) => [`${value.toFixed(1)} kΩ`, "Gas Resistance"]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <ReferenceLine y={50} stroke="#f59e0b" strokeDasharray="5 5" opacity={0.5} label={{ value: "Low", fill: "#f59e0b", fontSize: 10 }} />
              <Area
                type="monotone"
                dataKey="gas"
                stroke="#14b8a6"
                strokeWidth={2.5}
                fill="url(#gasGradientLive)"
                isAnimationActive={true}
                animationDuration={500}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
