// src/pages/Dashboard.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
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
import type { TemperatureDataPoint } from "@/components/dashboard/TemperatureChart";
import { HumidityChart as HumidityChartRaw } from "@/components/dashboard/HumidityChart";
import type { HumidityDataPoint } from "@/components/dashboard/HumidityChart";
import { GasLevelChart as GasLevelChartRaw } from "@/components/dashboard/GasLevelChart";
import type { GasDataPoint } from "@/components/dashboard/GasLevelChart";
import { DetectionGallery as DetectionGalleryRaw } from "@/components/dashboard/DetectionGallery";
import { AlertsList as AlertsListRaw } from "@/components/dashboard/AlertsList";
import type { ComponentType } from "react";
import { FruitDetection } from "@/components/dashboard/FruitDetection";
import { onFruitUpdate, offFruitUpdate } from "@/api/socket";
import type { FruitUpdateData } from "@/api/socket";

/**
 * Local typed aliases for imported components.
 * We don't modify the original components — we only tell TS which props we will pass.
 * This avoids TypeScript complaining that 'big'/'large'/'compact' etc don't exist on IntrinsicAttributes.
 */

const TemperatureChart = TemperatureChartRaw as unknown as ComponentType<{ big?: boolean; data?: TemperatureDataPoint[] }>;
const HumidityChart = HumidityChartRaw as unknown as ComponentType<{ big?: boolean; data?: HumidityDataPoint[] }>;
const GasLevelChart = GasLevelChartRaw as unknown as ComponentType<{ large?: boolean; data?: GasDataPoint[] }>;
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
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (e) {
      return "light";
    }
  });

  const [activeTab, setActiveTab] = useState<string>("overview");

  // Live sensor data from Raspberry Pi
  const [liveSensors, setLiveSensors] = useState<{
    temperature: number | null;
    humidity: number | null;
    gas_resistance: number | null;
    pressure: number | null;
  }>({ temperature: null, humidity: null, gas_resistance: null, pressure: null });

  const [liveDetection, setLiveDetection] = useState<{
    label: string;
    grade: string;
    confidence: number;
    freshness_index: number;
  } | null>(null);

  const [piConnected, setPiConnected] = useState(false);
  const [stats, setStats] = useState({
    totalScanned: 0,
    goodProduce: 0,
    rejected: 0,
    accuracy: 0,
  });

  // Track unique fruit scans: only count when label changes or gap > 5s
  const prevLabelRef = useRef<string | null>(null);
  const lastUpdateTimeRef = useRef<number>(0);
  const NEW_FRUIT_GAP_MS = 5000; // 5 seconds gap = new fruit

  // Rolling sensor history for charts (max 30 points)
  const MAX_HISTORY = 30;
  const [tempHistory, setTempHistory] = useState<TemperatureDataPoint[]>([]);
  const [humHistory, setHumHistory] = useState<HumidityDataPoint[]>([]);
  const [gasHistory, setGasHistory] = useState<GasDataPoint[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("fg_theme", theme);
    } catch (e) { /* noop */ }
  }, [theme]);

  // Listen for real-time Pi data to update overview sensors + chart histories
  useEffect(() => {
    const handlePiData = (data: FruitUpdateData) => {
      setPiConnected(true);

      const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      if (data.sensors) {
        setLiveSensors({
          temperature: data.sensors.temperature ?? null,
          humidity: data.sensors.humidity ?? null,
          gas_resistance: data.sensors.gas_resistance ?? null,
          pressure: data.sensors.pressure ?? null,
        });

        // Accumulate chart history
        if (data.sensors.temperature != null) {
          setTempHistory(prev => [
            ...prev.slice(-(MAX_HISTORY - 1)),
            { time: timeLabel, temp: data.sensors.temperature! },
          ]);
        }
        if (data.sensors.humidity != null) {
          setHumHistory(prev => [
            ...prev.slice(-(MAX_HISTORY - 1)),
            { time: timeLabel, humidity: data.sensors.humidity! },
          ]);
        }
        if (data.sensors.gas_resistance != null) {
          setGasHistory(prev => [
            ...prev.slice(-(MAX_HISTORY - 1)),
            { time: timeLabel, gas: data.sensors.gas_resistance! },
          ]);
        }
      }

      setLiveDetection({
        label: data.label,
        grade: data.grade,
        confidence: data.confidence,
        freshness_index: data.freshness_index,
      });

      // Update stats — only count as new scan if label changed or >5s gap
      const now = Date.now();
      const isNewFruit =
        prevLabelRef.current === null ||
        data.label !== prevLabelRef.current ||
        (now - lastUpdateTimeRef.current) > NEW_FRUIT_GAP_MS;

      prevLabelRef.current = data.label;
      lastUpdateTimeRef.current = now;

      if (isNewFruit) {
        setStats(prev => {
          const isSpoiled = data.grade.toUpperCase().includes("SPOILED") || data.grade.toUpperCase().includes("BAD");
          const total = prev.totalScanned + 1;
          const rejected = prev.rejected + (isSpoiled ? 1 : 0);
          const good = total - rejected;
          return {
            totalScanned: total,
            goodProduce: good,
            rejected: rejected,
            accuracy: total > 0 ? parseFloat(((good / total) * 100).toFixed(1)) : 0,
          };
        });
      }
    };

    onFruitUpdate(handlePiData);
    return () => offFruitUpdate(handlePiData);
  }, []);

  // Determine sensor status
  const getTempStatus = (t: number | null) => {
    if (t === null) return "normal";
    if (t > 35 || t < 5) return "danger";
    if (t > 30 || t < 10) return "warning";
    return "normal";
  };
  const getHumStatus = (h: number | null) => {
    if (h === null) return "normal";
    if (h > 80 || h < 30) return "warning";
    return "normal";
  };
  const getGasStatus = (g: number | null) => {
    if (g === null) return "normal";
    if (g < 20) return "danger";
    if (g < 50) return "warning";
    return "normal";
  };

  // Friendly tips for farmers based on sensors (small helper)
  const farmerTips = [
    { id: "temp", title: "Temperature", tip: "Keep produce shaded if > 30°C. Consider wet burlap to cool." },
    { id: "humid", title: "Humidity", tip: "High humidity helps some produce — ventilate gently to avoid mold." },
    { id: "gas", title: "Gas Sensor (Ethylene)", tip: "High ethylene speeds ripening. Separate ripe from raw to extend shelf life." },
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
            {/* Pi Connection Status */}
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${piConnected
              ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}>
              <div className={`w-2 h-2 rounded-full ${piConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              {piConnected ? 'Pi Connected' : 'Pi Offline'}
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
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">Since session start</div>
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
                <span className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Fresh Rate</span>
                <Camera className="w-5 h-5 text-yellow-600 dark:text-yellow-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-4xl font-extrabold text-yellow-600 dark:text-yellow-400 tracking-tight">{stats.accuracy}%</div>
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">Of scanned produce</div>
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
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
              Current Conditions
              {piConnected && <span className="ml-3 text-sm font-normal text-green-500">● Live from Pi</span>}
            </h2>

            {/* Environmental Sensors — now showing LIVE data */}
            <div className="grid md:grid-cols-3 gap-6">
              <SensorCard
                title="Temperature"
                value={liveSensors.temperature != null ? liveSensors.temperature.toFixed(1) : "—"}
                unit={liveSensors.temperature != null ? "°C" : ""}
                icon={Thermometer}
                status={getTempStatus(liveSensors.temperature)}
                trend="stable"
                color="primary"
                large
              />
              <SensorCard
                title="Humidity"
                value={liveSensors.humidity != null ? liveSensors.humidity.toFixed(1) : "—"}
                unit={liveSensors.humidity != null ? "%" : ""}
                icon={Droplets}
                status={getHumStatus(liveSensors.humidity)}
                trend="stable"
                color="secondary"
                large
              />
              <SensorCard
                title="Gas Resistance"
                value={liveSensors.gas_resistance != null ? liveSensors.gas_resistance.toFixed(1) : "—"}
                unit={liveSensors.gas_resistance != null ? "kΩ" : ""}
                icon={Wind}
                status={getGasStatus(liveSensors.gas_resistance)}
                trend="stable"
                color="warning"
                large
              />
            </div>

            {/* Current Detection Summary */}
            {liveDetection && (
              <Card className={`shadow-lg p-6 border-l-4 ${liveDetection.grade.toUpperCase().includes('SPOILED') || liveDetection.grade.toUpperCase().includes('BAD')
                ? 'border-l-red-500 dark:border-l-red-400'
                : 'border-l-emerald-500 dark:border-l-emerald-400'
                } dark:bg-gray-800/80`}>
                <CardContent className="p-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold mb-1">Latest Detection</div>
                      <div className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">{liveDetection.label}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Confidence: {(liveDetection.confidence * 100).toFixed(1)}% · Freshness: {liveDetection.freshness_index.toFixed(1)}
                      </div>
                    </div>
                    <div className={`text-2xl font-extrabold px-4 py-2 rounded-xl ${liveDetection.grade.toUpperCase().includes('SPOILED') || liveDetection.grade.toUpperCase().includes('BAD')
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                      }`}>
                      {liveDetection.grade}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4"><TemperatureChart big data={tempHistory} /></Card>
              <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4"><HumidityChart big data={humHistory} /></Card>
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
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
              Detailed Sensor Data
              {piConnected && <span className="ml-3 text-sm font-normal text-green-500">● Live from Pi</span>}
            </h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SensorCard
                title="Temperature"
                value={liveSensors.temperature != null ? liveSensors.temperature.toFixed(1) : "—"}
                unit={liveSensors.temperature != null ? "°C" : ""}
                icon={Thermometer}
                status={getTempStatus(liveSensors.temperature)}
                trend="stable"
                color="primary"
                detailed
              />
              <SensorCard
                title="Humidity"
                value={liveSensors.humidity != null ? liveSensors.humidity.toFixed(1) : "—"}
                unit={liveSensors.humidity != null ? "%" : ""}
                icon={Droplets}
                status={getHumStatus(liveSensors.humidity)}
                trend="stable"
                color="secondary"
                detailed
              />
              <SensorCard
                title="Gas Resistance"
                value={liveSensors.gas_resistance != null ? liveSensors.gas_resistance.toFixed(1) : "—"}
                unit={liveSensors.gas_resistance != null ? "kΩ" : ""}
                icon={Wind}
                status={getGasStatus(liveSensors.gas_resistance)}
                trend="stable"
                color="warning"
                detailed
              />
              <SensorCard
                title="Atmospheric Pressure"
                value={liveSensors.pressure != null ? liveSensors.pressure.toFixed(1) : "—"}
                unit={liveSensors.pressure != null ? "hPa" : ""}
                icon={Wind}
                status="normal"
                trend="stable"
                color="primary"
                detailed
              />
            </div>

            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mt-8 mb-4">Gas Concentration Trend</h2>
            <Card className="shadow-lg dark:shadow-xl dark:bg-gray-800/80 p-4">
              <GasLevelChart large data={gasHistory} />
            </Card>
          </TabsContent>


          {/* Detection Tab Content */}
          <TabsContent value="detection" className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">AI Vision & Spoilage Gallery</h2>

            {/* Full Real-time Detection — now takes full width */}
            <FruitDetection />

            <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 p-4 bg-gray-100 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 rounded-lg">
              <span className="font-semibold text-green-700 dark:text-green-300">Tips:</span> The camera feed, AI detection results, and BME688 sensor readings are streamed live from your Raspberry Pi. Data is automatically saved to the database for historical analysis.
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

      {/* Required CSS for animations and custom classes */}
      <style>{`
        .glass-effect {
            background-color: rgba(255, 255, 255, 0.8);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        }
        .dark .glass-effect {
            background-color: rgba(17, 24, 39, 0.8);
        }

        /* Simple animations for better UX */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.8s ease-out; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.8s ease-out 0.2s backwards; }
        
        .hover\\:shadow-card:hover {
            box-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.1), 0 4px 6px -2px rgba(34, 197, 94, 0.05);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;