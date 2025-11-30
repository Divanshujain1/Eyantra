// src/pages/Dashboard.tsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import useReadings from "@/hooks/useReadings";
import type { SensorReading } from "@/types/reading";
import { Card, CardContent } from "@/components/ui/card";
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
  LogOut,
  Sun,
  Moon
} from "lucide-react";
import { SensorCard as SensorCardRaw } from "@/components/dashboard/SensorCard";
import { TemperatureChart as TemperatureChartRaw } from "@/components/dashboard/TemperatureChart";
import { HumidityChart as HumidityChartRaw } from "@/components/dashboard/HumidityChart";
import { GasLevelChart as GasLevelChartRaw } from "@/components/dashboard/GasLevelChart";
import { DetectionGallery as DetectionGalleryRaw } from "@/components/dashboard/DetectionGallery";
import { AlertsList as AlertsListRaw } from "@/components/dashboard/AlertsList";
import type { ComponentType } from "react";

/**
 * Local typed aliases for imported components.
 * We don't modify the original components — we only tell TS which props we will pass.
 * This avoids TypeScript complaining that 'big'/'large'/'compact' etc don't exist on IntrinsicAttributes.
 */

const TemperatureChart = TemperatureChartRaw as unknown as ComponentType<{ big?: boolean }>;
const HumidityChart = HumidityChartRaw as unknown as ComponentType<{ big?: boolean }>;
const GasLevelChart = GasLevelChartRaw as unknown as ComponentType<{ large?: boolean }>;
const DetectionGallery = DetectionGalleryRaw as unknown as ComponentType<{ showLabels?: boolean }>;
const AlertsList = AlertsListRaw as unknown as ComponentType<{ compact?: boolean }>;

type SensorCardProps = {
  title: string;
  value: number | string;
  unit?: string;
  icon?: ComponentType<unknown>;
  status?: string;
  trend?: string;
  color?: string;
  large?: boolean;
  detailed?: boolean;
};
const SensorCard = SensorCardRaw as unknown as ComponentType<SensorCardProps>;

const Dashboard: React.FC = () => {
  const { readings, latestReading } = useReadings({ limit: 200, autoRefresh: true });

  // theme: "light" | "dark"
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("fg_theme");
      if (saved === "dark" || saved === "light") return saved;
      // Note: Assumes default theme preference uses Tailwind's 'dark' class based on OS setting
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (e) {
      /* noop: localStorage or matchMedia may be unavailable in some environments */
      return "light";
    }
  });

  const [activeTab, setActiveTab] = useState<string>("overview");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("fg_theme", theme);
    } catch (e) {
      /* noop: ignore localStorage write failures */
    }
  }, [theme]);

  // Simulated real-time sensor data (keeps same schema)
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

  // Friendly tips for farmers based on sensors (small helper)
  const farmerTips = [
    { id: "temp", title: "Temperature", tip: "Keep produce shaded if > 30°C. Consider wet burlap to cool." },
    { id: "humid", title: "Humidity", tip: "High humidity helps some produce — ventilate gently to avoid mold." },
    { id: "gas", title: "Gas (Ethylene/VOC)", tip: "High ethylene speeds ripening. Separate ripe from raw to extend shelf life." },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50/50 to-gray-50 dark:from-gray-900 dark:via-gray-800/50 dark:to-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-500">
      {/* Header */}
      <nav className="border-b dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg sticky top-0 z-50 shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
              <Leaf className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />
            </div>
            <div>
              <div className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-700 dark:from-green-400 dark:to-emerald-500 drop-shadow-sm transition-all duration-300">
                Fresh Guard AI
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Farm-friendly produce monitoring</div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-sm text-gray-500 dark:text-gray-400">
              System: <span className="text-green-600 dark:text-green-400 font-bold">Active</span>
            </div>

            {/* Theme toggle */}
            <div className="flex items-center gap-2">
              <button
                aria-label="Toggle theme"
                className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
              </button>

              <Link to="/login">
                <Button variant="outline" size="sm" className="border-green-600 text-green-700 dark:border-green-400 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/50 transition-colors">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-10">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-1 text-gray-800 dark:text-gray-100 drop-shadow-sm">Real-Time Dashboard 🌱</h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Monitor critical environmental factors and AI detection summaries.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 animate-slide-up">
          {/* Total Scanned */}
          <Card className="group border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl transition-all duration-300 hover:shadow-2xl hover:border-green-500/80 dark:hover:border-green-400/80">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Total Scanned</span>
                <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">{stats.totalScanned}</div>
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">Since last harvest</div>
            </CardContent>
          </Card>

          {/* Good Produce */}
          <Card className="group border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl transition-all duration-300 hover:shadow-2xl hover:border-blue-500/80 dark:hover:border-blue-400/80">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Good Produce</span>
                <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-4xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight">{stats.goodProduce}</div>
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">Ready for market</div>
            </CardContent>
          </Card>

          {/* Rejected */}
          <Card className="group border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl transition-all duration-300 hover:shadow-2xl hover:border-red-500/80 dark:hover:border-red-400/80">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Rejected</span>
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-4xl font-extrabold text-red-600 dark:text-red-400 tracking-tight">{stats.rejected}</div>
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">For compost or rework</div>
            </CardContent>
          </Card>

          {/* Accuracy */}
          <Card className="group border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl transition-all duration-300 hover:shadow-2xl hover:border-yellow-500/80 dark:hover:border-yellow-400/80">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Accuracy</span>
                <Camera className="w-5 h-5 text-yellow-600 dark:text-yellow-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-4xl font-extrabold text-yellow-600 dark:text-yellow-400 tracking-tight">{stats.accuracy}%</div>
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">Model confidence</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          {/* Tabs List Styling */}
          <TabsList className="grid w-full max-w-lg mx-auto grid-cols-3 h-12 bg-gray-200/50 dark:bg-gray-700/50 p-1 rounded-xl shadow-inner border border-gray-300 dark:border-gray-600">
            <TabsTrigger 
              value="overview" 
              className="font-semibold text-lg data-[state=active]:bg-white dark:data-[state=active]:bg-green-700 data-[state=active]:text-green-700 dark:data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl transition-all duration-300 hover:text-green-600 dark:hover:text-green-300"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="sensors" 
              className="font-semibold text-lg data-[state=active]:bg-white dark:data-[state=active]:bg-green-700 data-[state=active]:text-green-700 dark:data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl transition-all duration-300 hover:text-green-600 dark:hover:text-green-300"
            >
              Sensors
            </TabsTrigger>
            <TabsTrigger 
              value="detection" 
              className="font-semibold text-lg data-[state=active]:bg-white dark:data-[state=active]:bg-green-700 data-[state=active]:text-green-700 dark:data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl transition-all duration-300 hover:text-green-600 dark:hover:text-green-300"
            >
              Detection
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab Content */}
          <TabsContent value="overview" className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Current Conditions</h2>
            
            {/* Environmental Sensors */}
            <div className="grid md:grid-cols-3 gap-6">
              <SensorCard
                title="Temperature"
                value={sensorData.temperature.value}
                unit={sensorData.temperature.unit}
                icon={Thermometer}
                status={sensorData.temperature.status}
                trend={sensorData.temperature.trend}
                color="primary"
                large
              />
              <SensorCard
                title="Humidity"
                value={sensorData.humidity.value}
                unit={sensorData.humidity.unit}
                icon={Droplets}
                status={sensorData.humidity.status}
                trend={sensorData.humidity.trend}
                color="secondary"
                large
              />
              <SensorCard
                title="VOC Level"
                value={sensorData.voc.value}
                unit={sensorData.voc.unit}
                icon={Wind}
                status={sensorData.voc.status}
                trend={sensorData.voc.trend}
                color="warning"
                large
              />
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4"><TemperatureChart big /></Card>
              <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4"><HumidityChart big /></Card>
            </div>

            {/* Farmer Tips & Quick Actions */}
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mt-8 mb-4">Agronomist Tips</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {farmerTips.map((t) => (
                <Card key={t.id} className="p-4 bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-all duration-300 border-l-4 border-green-500 dark:border-green-400">
                  <CardContent className="p-0">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0">
                          <Leaf className="w-5 h-5 text-green-700 dark:text-green-300" />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-lg text-gray-800 dark:text-gray-50">{t.title}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{t.tip}</div>
                      </div>
                    </div>
                    <div className="mt-4 text-right">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 transition-colors" onClick={() => alert(`${t.title} tip: ${t.tip}`)}>
                        Quick Tip
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Alerts */}
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mt-8 mb-4">System Alerts</h2>
            <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4">
              <AlertsList compact />
            </Card>
          </TabsContent>

          {/* Sensors Tab Content */}
          <TabsContent value="sensors" className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Detailed Sensor Data</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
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

            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mt-8 mb-4">Gas Concentration Trend</h2>
            <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4">
              <GasLevelChart large />
            </Card>
          </TabsContent>

          {/* Detection Tab Content */}
          <TabsContent value="detection" className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">AI Vision & Spoilage Gallery</h2>
            <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4">
              <DetectionGallery showLabels />
            </Card>

            <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 p-4 bg-gray-100 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 rounded-lg">
              <span className="font-semibold text-green-700 dark:text-green-300">Tips:</span> Tap any image to see why the model flagged an item (ripeness, damage, contamination). Images are flagged based on visual data combined with predictive gas sensor data.
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer quick contact for farmers */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <Card className="p-4 bg-white dark:bg-gray-800 shadow-lg border-l-4 border-green-500 dark:border-green-400">
            <CardContent className="p-0">
              <div className="font-bold text-lg text-gray-800 dark:text-gray-50">Need help? 📞</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Call your local agronomist or use the quick guide for issue resolution.</div>
              <div className="mt-4 flex gap-3">
                <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 transition-colors" onClick={() => alert("Calling agronomist...")}>Call Agronomist</Button>
                <Button variant="outline" className="border-green-500 text-green-600 dark:border-green-400 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700 transition-colors" onClick={() => alert("Opening quick guide...")}>
                  Quick Guide
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="p-4 bg-white dark:bg-gray-800 shadow-lg border-l-4 border-blue-500 dark:border-blue-400">
            <CardContent className="p-0">
              <div className="font-bold text-lg text-gray-800 dark:text-gray-50">Daily summary 📧</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Automated summary of activity and alerts sent to your phone at 6:00 PM local time (configurable).</div>
            </CardContent>
          </Card>

          <Card className="p-4 bg-white dark:bg-gray-800 shadow-lg border-l-4 border-yellow-500 dark:border-yellow-400">
            <CardContent className="p-0">
              <div className="font-bold text-lg text-gray-800 dark:text-gray-50">Share Data 🔗</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Securely share this live dashboard with verified buyers or co-operatives.</div>
              <div className="mt-4">
                <Button className="bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 transition-colors text-white" onClick={() => alert("Share link copied")}>Copy Share Link</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Required CSS for animations and custom classes (copied from Index.tsx or inferred) */}
      <style>{`
        .glass-effect {
            background-color: rgba(255, 255, 255, 0.8);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        }
        .dark .glass-effect {
            background-color: rgba(17, 24, 39, 0.8); /* dark:bg-gray-900/80 */
        }

        /* Simple animations for better UX */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.8s ease-out; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.8s ease-out 0.2s backwards; }
        
        .hover\\:shadow-card:hover {
            box-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.1), 0 4px 6px -2px rgba(34, 197, 94, 0.05); /* subtle green shadow */
        }
      `}</style>
    </div>
  );
};

export default Dashboard;