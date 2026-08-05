import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, CheckCircle2 } from "lucide-react";

const alerts = [
  {
    id: 1,
    type: "warning",
    message: "VOC levels slightly elevated in storage unit 2",
    timestamp: "5 minutes ago",
  },
  {
    id: 2,
    type: "info",
    message: "Batch #1247 completed scanning - 98% success rate",
    timestamp: "15 minutes ago",
  },
  {
    id: 3,
    type: "success",
    message: "UV-C sterilization cycle completed successfully",
    timestamp: "30 minutes ago",
  },
  {
    id: 4,
    type: "info",
    message: "Temperature normalized in storage unit 1",
    timestamp: "1 hour ago",
  },
];

const alertConfig = {
  warning: {
    icon: AlertTriangle,
    color: "bg-warning/10 text-warning border-warning/20",
  },
  info: {
    icon: Info,
    color: "bg-secondary/10 text-secondary border-secondary/20",
  },
  success: {
    icon: CheckCircle2,
    color: "bg-success/10 text-success border-success/20",
  },
};

export const AlertsList = () => {
  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Recent Alerts</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert) => {
            const config = alertConfig[alert.type as keyof typeof alertConfig];
            const Icon = config.icon;

            return (
              <div
                key={alert.id}
                className={`flex gap-3 p-4 rounded-lg border-2 ${config.color} transition-all hover:shadow-md`}
              >
                <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-tight">
                    {alert.message}
                  </p>
                  <p className="text-xs opacity-70">{alert.timestamp}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
