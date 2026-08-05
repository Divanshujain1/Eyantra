import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export interface HumidityDataPoint {
  time: string;
  humidity: number;
}

interface HumidityChartProps {
  data?: HumidityDataPoint[];
  big?: boolean;
}

export const HumidityChart = ({ data, big }: HumidityChartProps) => {
  const chartData = data && data.length > 0 ? data : [];
  const hasLiveData = chartData.length > 0;

  // Auto-scale Y axis with padding
  const humValues = chartData.map(d => d.humidity);
  const minHum = Math.max(0, Math.floor(Math.min(...humValues) - 5));
  const maxHum = Math.min(100, Math.ceil(Math.max(...humValues) + 5));

  return (
    <Card className="border-2 border-transparent">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span>💧 Humidity Levels</span>
          {hasLiveData && (
            <span className="text-xs font-normal text-blue-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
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
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="humidityGradientLive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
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
                domain={[minHum, maxHum]}
                tickLine={false}
                unit="%"
                width={50}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, "Humidity"]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="5 5" opacity={0.5} label={{ value: "High", fill: "#ef4444", fontSize: 10 }} />
              <Area
                type="monotone"
                dataKey="humidity"
                stroke="#3b82f6"
                strokeWidth={2.5}
                fill="url(#humidityGradientLive)"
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
