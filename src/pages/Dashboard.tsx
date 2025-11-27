import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Leaf, 
  Thermometer, 
  Droplets, 
  Wind, 
  Camera, 
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  LogOut
} from "lucide-react";
import { SensorCard } from "@/components/dashboard/SensorCard";
import { TemperatureChart } from "@/components/dashboard/TemperatureChart";
import { HumidityChart } from "@/components/dashboard/HumidityChart";
import { GasLevelChart } from "@/components/dashboard/GasLevelChart";
import { DetectionGallery } from "@/components/dashboard/DetectionGallery";
import { AlertsList } from "@/components/dashboard/AlertsList";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  // Simulated real-time sensor data
  const sensorData = {
    temperature: { value: 24.5, unit: "°C", status: "normal" as const, trend: "stable" as const },
    humidity: { value: 65, unit: "%", status: "normal" as const, trend: "up" as const },
    h2s: { value: 0.8, unit: "ppm", status: "normal" as const, trend: "down" as const },
    voc: { value: 45, unit: "ppb", status: "warning" as const, trend: "up" as const },
    ethylene: { value: 2.1, unit: "ppm", status: "normal" as const, trend: "stable" as const },
  };

  const stats = {
    totalScanned: 1247,
    goodProduce: 1156,
    rejected: 91,
    accuracy: 92.7,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Header */}
      <nav className="border-b glass-effect sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold gradient-primary bg-clip-text text-transparent">
              Fresh Guard AI
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              System Status: <span className="text-success font-medium">Active</span>
            </span>
            <Link to="/login">
              <Button variant="outline" size="sm">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Real-time monitoring and analytics</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
          <Card className="group border-2 hover:border-primary/60 transition-all duration-300 hover:shadow-card bg-gradient-to-br from-card to-primary-light/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-semibold uppercase tracking-wide">Total Scanned</span>
                <TrendingUp className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold tracking-tight">{stats.totalScanned}</div>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-success/60 transition-all duration-300 hover:shadow-card bg-gradient-to-br from-card to-success-light/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-semibold uppercase tracking-wide">Good Produce</span>
                <CheckCircle2 className="w-5 h-5 text-success group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold text-success tracking-tight">{stats.goodProduce}</div>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-destructive/60 transition-all duration-300 hover:shadow-card bg-gradient-to-br from-card to-destructive/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-semibold uppercase tracking-wide">Rejected</span>
                <AlertTriangle className="w-5 h-5 text-destructive group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold text-destructive tracking-tight">{stats.rejected}</div>
            </CardContent>
          </Card>

          <Card className="group border-2 hover:border-secondary/60 transition-all duration-300 hover:shadow-card bg-gradient-to-br from-card to-secondary-light/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-semibold uppercase tracking-wide">Accuracy</span>
                <Camera className="w-5 h-5 text-secondary group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-3xl font-bold text-secondary tracking-tight">{stats.accuracy}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sensors">Sensors</TabsTrigger>
            <TabsTrigger value="detection">Detection</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 animate-fade-in">
            {/* Environmental Sensors */}
            <div className="grid md:grid-cols-3 gap-4">
              <SensorCard
                title="Temperature"
                value={sensorData.temperature.value}
                unit={sensorData.temperature.unit}
                icon={Thermometer}
                status={sensorData.temperature.status}
                trend={sensorData.temperature.trend}
                color="primary"
              />
              <SensorCard
                title="Humidity"
                value={sensorData.humidity.value}
                unit={sensorData.humidity.unit}
                icon={Droplets}
                status={sensorData.humidity.status}
                trend={sensorData.humidity.trend}
                color="secondary"
              />
              <SensorCard
                title="VOC Level"
                value={sensorData.voc.value}
                unit={sensorData.voc.unit}
                icon={Wind}
                status={sensorData.voc.status}
                trend={sensorData.voc.trend}
                color="warning"
              />
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
              <TemperatureChart />
              <HumidityChart />
            </div>

            {/* Alerts */}
            <AlertsList />
          </TabsContent>

          {/* Sensors Tab */}
          <TabsContent value="sensors" className="space-y-6 animate-fade-in">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              <SensorCard
                title="Temperature"
                value={sensorData.temperature.value}
                unit={sensorData.temperature.unit}
                icon={Thermometer}
                status={sensorData.temperature.status}
                trend={sensorData.temperature.trend}
                color="primary"
                detailed
              />
              <SensorCard
                title="Humidity"
                value={sensorData.humidity.value}
                unit={sensorData.humidity.unit}
                icon={Droplets}
                status={sensorData.humidity.status}
                trend={sensorData.humidity.trend}
                color="secondary"
                detailed
              />
              <SensorCard
                title="H₂S Gas"
                value={sensorData.h2s.value}
                unit={sensorData.h2s.unit}
                icon={Wind}
                status={sensorData.h2s.status}
                trend={sensorData.h2s.trend}
                color="primary"
                detailed
              />
              <SensorCard
                title="VOC Level"
                value={sensorData.voc.value}
                unit={sensorData.voc.unit}
                icon={Wind}
                status={sensorData.voc.status}
                trend={sensorData.voc.trend}
                color="warning"
                detailed
              />
              <SensorCard
                title="Ethylene"
                value={sensorData.ethylene.value}
                unit={sensorData.ethylene.unit}
                icon={Wind}
                status={sensorData.ethylene.status}
                trend={sensorData.ethylene.trend}
                color="secondary"
                detailed
              />
            </div>

            <GasLevelChart />
          </TabsContent>

          {/* Detection Tab */}
          <TabsContent value="detection" className="space-y-6 animate-fade-in">
            <DetectionGallery />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
