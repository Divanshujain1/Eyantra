import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface SensorCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  status: "normal" | "warning" | "danger";
  trend: "up" | "down" | "stable";
  color: "primary" | "secondary" | "warning";
  detailed?: boolean;
}

const statusColors = {
  normal: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
};

const colorClasses = {
  primary: "text-primary bg-primary/10",
  secondary: "text-secondary bg-secondary/10",
  warning: "text-warning bg-warning/10",
};

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
};

export const SensorCard = ({
  title,
  value,
  unit,
  icon: Icon,
  status,
  trend,
  color,
  detailed = false,
}: SensorCardProps) => {
  const TrendIcon = trendIcons[trend];

  return (
    <Card className="border-2 hover:shadow-glow transition-all duration-300 animate-scale-in">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">{value}</span>
            <span className="text-muted-foreground">{unit}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline" className={statusColors[status]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <TrendIcon className="w-4 h-4" />
              <span className="capitalize">{trend}</span>
            </div>
          </div>

          {detailed && (
            <div className="pt-2 border-t space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last updated:</span>
                <span className="font-medium">2 min ago</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">24h avg:</span>
                <span className="font-medium">{(value * 0.95).toFixed(1)} {unit}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
