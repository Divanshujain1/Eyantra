// src/components/dashboard/SensorCard.tsx
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export interface SensorCardProps {
  title: string;
  value: number | string;
  unit?: string;
  // allow any SVG props so className works
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  // strictly type these to keys of the maps below
  status?: keyof typeof statusColors | string;
  trend?: keyof typeof trendIcons | string;
  color?: keyof typeof colorClasses | string;
  detailed?: boolean;
  // Extra optional props used by pages (kept for compatibility)
  large?: boolean;
  big?: boolean;
  compact?: boolean;
  showLabels?: boolean;
}

const statusColors = {
  normal: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-destructive/10 text-destructive",
} as const;

const colorClasses = {
  primary: "text-primary bg-primary/10",
  secondary: "text-secondary bg-secondary/10",
  warning: "text-warning bg-warning/10",
} as const;

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
} as const;

export const SensorCard: React.FC<SensorCardProps> = ({
  title,
  value,
  unit,
  icon: Icon,
  status = "normal",
  trend = "stable",
  color = "primary",
  detailed = false,
}: SensorCardProps) => {
  // Ensure we have a valid TrendIcon component (fallback to Minus)
  const TrendIcon =
    (trend && (trendIcons as Record<string, React.ComponentType<unknown>>)[trend]) ||
    Minus;

  // Convert value to a number for arithmetic while preserving display value
  const numValue =
    typeof value === "number" ? value : parseFloat(String(value)) || 0;

  // Safe lookups for classes — if key not found, provide sensible fallback strings
  const statusClass =
    (status && (statusColors as Record<string, string>)[status]) ||
    statusColors.normal;
  const colorClass =
    (color && (colorClasses as Record<string, string>)[color]) ||
    colorClasses.primary;

  return (
    <Card className="group border-2 hover:border-primary/40 hover:shadow-elevated transition-all duration-500 animate-scale-in bg-gradient-to-br from-card to-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            {title}
          </CardTitle>

          <div
            className={`w-12 h-12 rounded-xl ${colorClass} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm`}
          >
            {/* render icon only if provided */}
            {Icon ? <Icon className="w-6 h-6" /> : null}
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
            <Badge variant="outline" className={`${statusClass} font-semibold`}>
              {/* status may be arbitrary string — guard safely */}
              {typeof status === "string"
                ? status.charAt(0).toUpperCase() + status.slice(1)
                : "Status"}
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
                <span className="font-semibold">
                  {(numValue * 0.95).toFixed(1)} {unit}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SensorCard;
