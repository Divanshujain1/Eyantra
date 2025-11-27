import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const data = [
  { time: "00:00", h2s: 0.7, voc: 42, ethylene: 2.0 },
  { time: "04:00", h2s: 0.6, voc: 38, ethylene: 1.8 },
  { time: "08:00", h2s: 0.8, voc: 45, ethylene: 2.2 },
  { time: "12:00", h2s: 0.9, voc: 48, ethylene: 2.4 },
  { time: "16:00", h2s: 0.7, voc: 43, ethylene: 2.0 },
  { time: "20:00", h2s: 0.8, voc: 45, ethylene: 2.1 },
];

export const GasLevelChart = () => {
  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Gas Sensor Readings (24h)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="time" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
            />
            <Legend />
            <Bar dataKey="h2s" name="H₂S (ppm)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="voc" name="VOC (ppb)" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="ethylene" name="Ethylene (ppm)" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
