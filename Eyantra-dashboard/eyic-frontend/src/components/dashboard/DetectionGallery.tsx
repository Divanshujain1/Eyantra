import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Camera } from "lucide-react";

const detections = [
  { id: 1, status: "good", confidence: 95, timestamp: "2 min ago" },
  { id: 2, status: "spoiled", confidence: 92, timestamp: "5 min ago" },
  { id: 3, status: "good", confidence: 97, timestamp: "8 min ago" },
  { id: 4, status: "good", confidence: 94, timestamp: "12 min ago" },
  { id: 5, status: "spoiled", confidence: 89, timestamp: "15 min ago" },
  { id: 6, status: "good", confidence: 96, timestamp: "18 min ago" },
];

export const DetectionGallery = () => {
  return (
    <div className="space-y-6">
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>AI Detection Results</CardTitle>
            <Badge variant="outline" className="bg-primary/10 text-primary">
              <Camera className="w-3 h-3 mr-1" />
              Live Monitoring
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {detections.map((detection) => (
              <Card
                key={detection.id}
                className={`border-2 ${
                  detection.status === "good"
                    ? "hover:border-success/50"
                    : "hover:border-destructive/50"
                } transition-colors`}
              >
                <CardContent className="p-4">
                  <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center">
                    {detection.status === "good" ? (
                      <CheckCircle2 className="w-12 h-12 text-success" />
                    ) : (
                      <XCircle className="w-12 h-12 text-destructive" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={
                          detection.status === "good"
                            ? "bg-success/10 text-success"
                            : "bg-destructive/10 text-destructive"
                        }
                      >
                        {detection.status === "good" ? "Fresh" : "Spoiled"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {detection.confidence}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {detection.timestamp}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-2 glass-effect">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-success mb-1">92.7%</div>
              <div className="text-sm text-muted-foreground">Overall Accuracy</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-1">1,156</div>
              <div className="text-sm text-muted-foreground">Good Detections</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-destructive mb-1">91</div>
              <div className="text-sm text-muted-foreground">Rejected Items</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
