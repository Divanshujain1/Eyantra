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
    <Card className="group border-2 hover:border-primary/40 hover:shadow-elevated transition-all duration-500 animate-scale-in bg-gradient-to-br from-card to-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            {title}
          </CardTitle>
          <div className={`w-12 h-12 rounded-xl ${colorClasses[color]} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight">{value}</span>
            <span className="text-lg text-muted-foreground font-medium">{unit}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline" className={`${statusColors[status]} font-semibold`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-medium">
              <TrendIcon className="w-4 h-4" />
              <span className="capitalize">{trend}</span>
            </div>
          </div>

          {detailed && (
            <div className="pt-3 border-t space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last updated:</span>
                <span className="font-semibold">2 min ago</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">24h avg:</span>
                <span className="font-semibold">{(value * 0.95).toFixed(1)} {unit}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
