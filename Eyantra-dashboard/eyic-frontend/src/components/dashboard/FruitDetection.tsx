import React, { useEffect, useState, useRef } from 'react';
import { onFruitUpdate, offFruitUpdate } from '../../api/socket';
import type { FruitUpdateData } from '../../api/socket';

// Detection history row
interface DetectionHistoryItem {
    label: string;
    confidence: number;
    grade: string;
    timestamp: number;
}

// Captured image snapshot
interface CapturedImage {
    image: string; // base64
    label: string;
    grade: string;
    confidence: number;
    timestamp: number;
}

export const FruitDetection: React.FC = () => {
    const [data, setData] = useState<FruitUpdateData | null>(null);
    const [history, setHistory] = useState<DetectionHistoryItem[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    // Gallery of captured fruit images (stored with unique fruit detection)
    const [gallery, setGallery] = useState<CapturedImage[]>([]);
    const [selectedImage, setSelectedImage] = useState<CapturedImage | null>(null);
    const prevLabelRef = useRef<string | null>(null);
    const lastCaptureTimeRef = useRef<number>(0);
    const CAPTURE_GAP_MS = 4000; // 4s gap = new fruit snapshot

    useEffect(() => {
        const handleUpdate = (newData: FruitUpdateData) => {
            setData(newData);
            setIsConnected(true);
            setLastUpdate(new Date());

            // History table
            setHistory(prev => {
                const item: DetectionHistoryItem = {
                    label: newData.label,
                    confidence: newData.confidence,
                    grade: newData.grade,
                    timestamp: newData.timestamp,
                };
                return [item, ...prev].slice(0, 15);
            });

            // Capture unique fruit images for gallery
            const now = Date.now();
            const isNewFruit =
                prevLabelRef.current === null ||
                newData.label !== prevLabelRef.current ||
                (now - lastCaptureTimeRef.current) > CAPTURE_GAP_MS;

            if (isNewFruit && newData.image) {
                prevLabelRef.current = newData.label;
                lastCaptureTimeRef.current = now;
                setGallery(prev => [{
                    image: newData.image!,
                    label: newData.label,
                    grade: newData.grade,
                    confidence: newData.confidence,
                    timestamp: newData.timestamp,
                }, ...prev].slice(0, 20)); // keep last 20 captures
            }
        };

        onFruitUpdate(handleUpdate);
        return () => offFruitUpdate(handleUpdate);
    }, []);

    // Stale connection check
    useEffect(() => {
        const interval = setInterval(() => {
            if (lastUpdate && Date.now() - lastUpdate.getTime() > 10000) {
                setIsConnected(false);
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [lastUpdate]);

    const getGradeColor = (grade: string) => {
        const g = grade.toUpperCase();
        if (g.includes('SPOILED') || g.includes('BAD')) return { bg: 'from-red-500/20 to-red-600/10', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-500' };
        if (g.includes('GRADE C')) return { bg: 'from-orange-500/20 to-orange-600/10', text: 'text-orange-400', border: 'border-orange-500/30', dot: 'bg-orange-500' };
        if (g.includes('GRADE B')) return { bg: 'from-yellow-500/20 to-yellow-600/10', text: 'text-yellow-400', border: 'border-yellow-500/30', dot: 'bg-yellow-500' };
        return { bg: 'from-emerald-500/20 to-emerald-600/10', text: 'text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-500' };
    };

    const getFreshnessBarColor = (index: number) => {
        if (index >= 80) return 'from-emerald-400 to-green-500';
        if (index >= 60) return 'from-yellow-400 to-amber-500';
        if (index >= 40) return 'from-orange-400 to-orange-600';
        return 'from-red-400 to-red-600';
    };

    // Waiting state
    if (!data) {
        return (
            <div className="col-span-full">
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8 shadow-2xl">
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="relative mb-6">
                            <div className="w-20 h-20 rounded-full border-4 border-gray-600/30 flex items-center justify-center">
                                <div className="w-16 h-16 rounded-full border-4 border-dashed border-green-500/50 animate-spin" style={{ animationDuration: '3s' }} />
                            </div>
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full animate-pulse" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-200 mb-2">Waiting for Raspberry Pi...</h3>
                        <p className="text-gray-400 text-sm text-center max-w-md">
                            Ensure your Raspberry Pi is running <code className="bg-gray-700 px-2 py-0.5 rounded text-green-400 text-xs">cuu.py</code> and
                            connected to the same network as your backend server.
                        </p>
                        <div className="mt-6 flex items-center gap-2 text-xs text-gray-500">
                            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                            Listening for fruit_update events...
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const gradeStyle = getGradeColor(data.grade);
    const freshnessColor = getFreshnessBarColor(data.freshness_index);
    const temp = data.sensors?.temperature;
    const hum = data.sensors?.humidity;
    const gas = data.sensors?.gas_resistance;
    const pres = data.sensors?.pressure;

    return (
        <div className="col-span-full space-y-6">
            {/* Connection Status Bar */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-500 ${isConnected
                ? 'bg-emerald-900/30 border border-emerald-500/30 text-emerald-400'
                : 'bg-red-900/30 border border-red-500/30 text-red-400'
                }`}>
                <div className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                {isConnected ? '🔴 Live — Raspberry Pi Connected' : '⚠️ Connection Lost — Waiting for data...'}
                {lastUpdate && (
                    <span className="ml-auto text-xs opacity-60">
                        Last: {lastUpdate.toLocaleTimeString()}
                    </span>
                )}
                <span className="ml-2 text-xs opacity-60">
                    📸 {gallery.length} captured
                </span>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Camera Feed Card */}
                <div className="lg:col-span-1 bg-gradient-to-br from-gray-800/60 to-gray-900/60 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-xl border border-gray-700/40 rounded-2xl overflow-hidden shadow-2xl">
                    <div className="px-5 py-3 border-b border-gray-700/40 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-sm font-semibold text-gray-200">Live Camera Feed</span>
                        </div>
                        <span className="text-xs text-gray-500 font-mono">{data.deviceId}</span>
                    </div>
                    <div className="relative aspect-video bg-black">
                        {data.image ? (
                            <img
                                ref={imageRef}
                                src={`data:image/jpeg;base64,${data.image}`}
                                alt="Live camera feed from Raspberry Pi"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500">
                                <span>No image available</span>
                            </div>
                        )}
                        {/* Overlay badge */}
                        <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-lg backdrop-blur-md font-bold text-sm border ${gradeStyle.border} ${gradeStyle.text}`}
                            style={{ background: 'rgba(0,0,0,0.5)' }}>
                            {data.grade}
                        </div>
                        {/* Label overlay */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
                            <div className="text-white font-bold text-lg">{data.label}</div>
                            <div className="text-gray-300 text-sm">
                                Confidence: {(data.confidence * 100).toFixed(1)}%
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detection Details Card */}
                <div className="lg:col-span-1 bg-gradient-to-br from-gray-800/60 to-gray-900/60 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-xl border border-gray-700/40 rounded-2xl p-6 shadow-2xl space-y-5">
                    <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                        🧠 AI Detection
                    </h3>

                    {/* Detection Result */}
                    <div className={`rounded-xl p-4 bg-gradient-to-r ${gradeStyle.bg} border ${gradeStyle.border}`}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-300 text-sm">Detected Item</span>
                            <span className={`font-bold text-lg ${gradeStyle.text}`}>{data.label}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-300 text-sm">Grade</span>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${gradeStyle.dot}`} />
                                <span className={`font-bold ${gradeStyle.text}`}>{data.grade}</span>
                            </div>
                        </div>
                    </div>

                    {/* Confidence Bar */}
                    <div>
                        <div className="flex justify-between text-sm mb-1.5">
                            <span className="text-gray-400">Confidence</span>
                            <span className="text-blue-300 font-mono font-bold">{(data.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-700/50 rounded-full h-3 overflow-hidden">
                            <div
                                className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-700 ease-out shadow-lg shadow-blue-500/20"
                                style={{ width: `${Math.min(data.confidence * 100, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Freshness Index */}
                    <div>
                        <div className="flex justify-between text-sm mb-1.5">
                            <span className="text-gray-400">Freshness Index</span>
                            <span className="text-emerald-300 font-mono font-bold">{data.freshness_index.toFixed(1)}</span>
                        </div>
                        <div className="w-full bg-gray-700/50 rounded-full h-3 overflow-hidden">
                            <div
                                className={`bg-gradient-to-r ${freshnessColor} h-full rounded-full transition-all duration-700 ease-out`}
                                style={{ width: `${Math.min(data.freshness_index, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Timestamp */}
                    <div className="pt-3 border-t border-gray-700/40 flex items-center justify-between text-xs text-gray-500">
                        <span>Timestamp</span>
                        <span className="font-mono">{new Date(data.timestamp * 1000).toLocaleTimeString()}</span>
                    </div>
                </div>

                {/* Sensor Data Card */}
                <div className="lg:col-span-1 bg-gradient-to-br from-gray-800/60 to-gray-900/60 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-xl border border-gray-700/40 rounded-2xl p-6 shadow-2xl space-y-4">
                    <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
                        📡 BME688 Sensors
                    </h3>

                    {/* Temperature */}
                    <div className="bg-gradient-to-r from-orange-500/10 to-red-500/5 border border-orange-500/20 rounded-xl p-4 flex items-center justify-between hover:border-orange-500/40 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-xl">🌡️</div>
                            <div>
                                <div className="text-sm text-gray-400">Temperature</div>
                                <div className="text-2xl font-bold text-orange-300">
                                    {temp != null ? `${temp.toFixed(1)}°C` : '—'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Humidity */}
                    <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/5 border border-blue-500/20 rounded-xl p-4 flex items-center justify-between hover:border-blue-500/40 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-xl">💧</div>
                            <div>
                                <div className="text-sm text-gray-400">Humidity</div>
                                <div className="text-2xl font-bold text-blue-300">
                                    {hum != null ? `${hum.toFixed(1)}%` : '—'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Pressure */}
                    <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/5 border border-purple-500/20 rounded-xl p-4 flex items-center justify-between hover:border-purple-500/40 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-xl">🏔️</div>
                            <div>
                                <div className="text-sm text-gray-400">Pressure</div>
                                <div className="text-2xl font-bold text-purple-300">
                                    {pres != null ? `${pres.toFixed(1)} hPa` : '—'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Gas Resistance */}
                    <div className="bg-gradient-to-r from-green-500/10 to-teal-500/5 border border-green-500/20 rounded-xl p-4 flex items-center justify-between hover:border-green-500/40 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-xl">💨</div>
                            <div>
                                <div className="text-sm text-gray-400">Gas Resistance</div>
                                <div className="text-2xl font-bold text-green-300">
                                    {gas != null ? `${gas.toFixed(1)} kΩ` : '—'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ======================== CAPTURED IMAGES GALLERY ======================== */}
            {gallery.length > 0 && (
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-xl border border-gray-700/40 rounded-2xl p-6 shadow-2xl">
                    <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                        📸 Captured Fruit Images
                        <span className="ml-2 text-xs font-normal text-gray-400 bg-gray-700/50 px-2 py-0.5 rounded-full">
                            {gallery.length} photos
                        </span>
                    </h3>

                    {/* Image Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {gallery.map((img, i) => {
                            const style = getGradeColor(img.grade);
                            return (
                                <div
                                    key={`${img.timestamp}-${i}`}
                                    className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl ${selectedImage === img ? 'border-blue-500 ring-2 ring-blue-500/30' : `${style.border} hover:border-opacity-80`
                                        }`}
                                    onClick={() => setSelectedImage(selectedImage === img ? null : img)}
                                >
                                    <div className="aspect-square bg-black">
                                        <img
                                            src={`data:image/jpeg;base64,${img.image}`}
                                            alt={`${img.label} - ${img.grade}`}
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                        />
                                    </div>

                                    {/* Grade badge overlay */}
                                    <div className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold backdrop-blur-md border ${style.border} ${style.text}`}
                                        style={{ background: 'rgba(0,0,0,0.6)' }}>
                                        {img.grade}
                                    </div>

                                    {/* Bottom overlay */}
                                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                                        <div className="text-white text-xs font-semibold truncate">{img.label}</div>
                                        <div className="text-gray-300 text-[10px]">{(img.confidence * 100).toFixed(0)}%</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Selected Image Detail View */}
                    {selectedImage && (
                        <div className="mt-4 bg-gray-800/60 border border-gray-700/40 rounded-xl p-4 animate-fade-in">
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="md:w-1/2">
                                    <img
                                        src={`data:image/jpeg;base64,${selectedImage.image}`}
                                        alt={selectedImage.label}
                                        className="w-full rounded-lg border border-gray-600/40"
                                    />
                                </div>
                                <div className="md:w-1/2 space-y-3">
                                    <div>
                                        <div className="text-xs text-gray-400 uppercase tracking-wider">Detected Item</div>
                                        <div className="text-2xl font-bold text-gray-100">{selectedImage.label}</div>
                                    </div>
                                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold border ${getGradeColor(selectedImage.grade).border} ${getGradeColor(selectedImage.grade).text}`}>
                                        <div className={`w-2.5 h-2.5 rounded-full ${getGradeColor(selectedImage.grade).dot}`} />
                                        {selectedImage.grade}
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400">Confidence</div>
                                        <div className="text-lg font-bold text-blue-300">{(selectedImage.confidence * 100).toFixed(1)}%</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400">Captured At</div>
                                        <div className="text-sm font-mono text-gray-300">{new Date(selectedImage.timestamp * 1000).toLocaleString()}</div>
                                    </div>
                                    <button
                                        className="mt-2 px-3 py-1.5 text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors"
                                        onClick={() => setSelectedImage(null)}
                                    >
                                        Close Detail
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Detection History Table */}
            {history.length > 0 && (
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 dark:from-gray-800/80 dark:to-gray-900/80 backdrop-blur-xl border border-gray-700/40 rounded-2xl p-6 shadow-2xl">
                    <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                        📋 Recent Detections
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-gray-400 border-b border-gray-700/40">
                                    <th className="text-left py-2 px-3">#</th>
                                    <th className="text-left py-2 px-3">Item</th>
                                    <th className="text-left py-2 px-3">Confidence</th>
                                    <th className="text-left py-2 px-3">Grade</th>
                                    <th className="text-left py-2 px-3">Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((item, i) => {
                                    const style = getGradeColor(item.grade);
                                    return (
                                        <tr key={`${item.timestamp}-${i}`} className="border-b border-gray-700/20 hover:bg-gray-700/20 transition-colors">
                                            <td className="py-2.5 px-3 text-gray-500 font-mono">{i + 1}</td>
                                            <td className="py-2.5 px-3 text-gray-200 font-medium">{item.label}</td>
                                            <td className="py-2.5 px-3">
                                                <span className="text-blue-300 font-mono">{(item.confidence * 100).toFixed(1)}%</span>
                                            </td>
                                            <td className="py-2.5 px-3">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${style.border} ${style.text}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                                                    {item.grade}
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-3 text-gray-400 font-mono text-xs">
                                                {new Date(item.timestamp * 1000).toLocaleTimeString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fadeIn 0.3s ease-out; }
            `}</style>
        </div>
    );
};

export default FruitDetection;
