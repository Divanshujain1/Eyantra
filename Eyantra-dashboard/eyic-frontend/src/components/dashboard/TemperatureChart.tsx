import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export interface TemperatureDataPoint {
  time: string;
  temp: number;
}

interface TemperatureChartProps {
  data?: TemperatureDataPoint[];
  big?: boolean;
}

export const TemperatureChart = ({ data, big }: TemperatureChartProps) => {
  const chartData = data && data.length > 0 ? data : [];
  const hasLiveData = chartData.length > 0;

  // Auto-scale Y axis with some padding
  const temps = chartData.map(d => d.temp);
  const minTemp = hasLiveData ? Math.floor(Math.min(...temps) - 2) : 18;
  const maxTemp = hasLiveData ? Math.ceil(Math.max(...temps) + 2) : 30;

  return (
    <Card className="border-2 border-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span>🌡️ Temperature Trend</span>
          {hasLiveData && (
            <span className="text-xs font-normal text-green-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasLiveData ? (
          <div className="flex items-center justify-center h-[250px] text-gray-400 text-sm">
            Waiting for live sensor data from Raspberry Pi...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={big ? 280 : 250}>
            <LineChart data={chartData}>
              <defs>
                <linearGradient id="tempLineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#ef4444" />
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
                domain={[minTemp, maxTemp]}
                tickLine={false}
                unit="°C"
                width={50}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
                formatter={(value: number) => [`${value.toFixed(1)}°C`, "Temperature"]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <ReferenceLine y={30} stroke="#f97316" strokeDasharray="5 5" opacity={0.5} label={{ value: "Warm", fill: "#f97316", fontSize: 10 }} />
              <Line
                type="monotone"
                dataKey="temp"
                stroke="url(#tempLineGradient)"
                strokeWidth={2.5}
                dot={{ fill: "#f97316", r: 3, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#ef4444", stroke: "#fff", strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={500}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
