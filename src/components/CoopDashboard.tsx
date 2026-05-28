import React, { useState } from "react";
import { Coop, MetricLog } from "../types";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, Legend 
} from "recharts";
import { 
  Thermometer, Droplets, Egg, CheckCircle2, AlertTriangle, 
  PlusCircle, RefreshCw, Feather, Users, Calendar, Trash2 
} from "lucide-react";
import { motion } from "motion/react";

interface CoopDashboardProps {
  coops: Coop[];
  metricLogs: MetricLog[];
  activeCoopId: string;
  setActiveCoopId: (id: string) => void;
  onUpdateCoop: (updatedCoop: Coop) => void;
  onAddMetricLog: (log: Omit<MetricLog, "id" | "timestamp">) => void;
  onResetData: () => void;
  onAddCoop: (coop: Omit<Coop, "id">) => void;
}

export default function CoopDashboard({
  coops,
  metricLogs,
  activeCoopId,
  setActiveCoopId,
  onUpdateCoop,
  onAddMetricLog,
  onResetData,
  onAddCoop,
}: CoopDashboardProps) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [showAddCoopForm, setShowAddCoopForm] = useState(false);
  
  // Form state
  const [feedInput, setFeedInput] = useState("100");
  const [waterInput, setWaterInput] = useState("250");
  const [mortalityInput, setMortalityInput] = useState("0");
  const [tempAdjust, setTempAdjust] = useState("26.5");
  const [humAdjust, setHumAdjust] = useState("62");

  // New Coop DOC state
  const [newCoopName, setNewCoopName] = useState("");
  const [newCoopType, setNewCoopType] = useState<"Broiler" | "Layer">("Broiler");
  const [newCoopDOC, setNewCoopDOC] = useState("3000");
  const [newCoopCapacity, setNewCoopCapacity] = useState("5000");

  const [formSuccess, setFormSuccess] = useState("");

  const activeCoop = coops.find((c) => c.id === activeCoopId) || coops[0];
  const activeLogs = metricLogs.filter((l) => l.coopId === activeCoopId);

  const handleAddCoopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoopName) return;

    onAddCoop({
      name: newCoopName,
      type: newCoopType,
      population: parseInt(newCoopDOC) || 3000,
      maxCapacity: parseInt(newCoopCapacity) || 5000,
      ageWeeks: 1,
      healthIndex: 100,
      temperature: 28.5,
      humidity: 60,
      waterLevel: 100,
      feedRemaining: 500,
      cycleDay: 1,
      coopStatus: "Optimal",
    });

    setNewCoopName("");
    setNewCoopDOC("3000");
    setFormSuccess(`Siklus Baru DOC berhasil dimasukkan ke kandang "${newCoopName}"!`);
    setTimeout(() => setFormSuccess(""), 3500);
    setShowAddCoopForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Optimal":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Perlu Perhatian":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-rose-50 text-rose-700 border-rose-200";
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "Broiler":
        return "bg-sky-50 text-sky-700 border-sky-100";
      case "Layer":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      default:
        return "bg-purple-50 text-purple-700 border-purple-100";
    }
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCoop) return;

    const loggedFeed = parseFloat(feedInput) || 0;
    const loggedWater = parseFloat(waterInput) || 0;
    const loggedMortality = parseInt(mortalityInput) || 0;
    const newTemp = parseFloat(tempAdjust) || activeCoop.temperature;
    const newHum = parseFloat(humAdjust) || activeCoop.humidity;

    // Trigger metric log insertion
    onAddMetricLog({
      coopId: activeCoop.id,
      temperature: newTemp,
      humidity: newHum,
      feedConsumed: loggedFeed,
      waterConsumed: loggedWater,
      mortality: loggedMortality,
    });

    // Update current State of Coop
    const updatedCoop: Coop = {
      ...activeCoop,
      temperature: newTemp,
      humidity: newHum,
      population: Math.max(0, activeCoop.population - loggedMortality),
      feedRemaining: Math.max(0, activeCoop.feedRemaining - loggedFeed),
      waterLevel: Math.max(0, Math.min(100, activeCoop.waterLevel - Math.floor(loggedWater / 10))),
    };

    // Evaluate health rules on-the-fly
    if (newTemp > 31 || newTemp < 20 || newHum > 80 || newHum < 40) {
      updatedCoop.coopStatus = "Perlu Perhatian";
      updatedCoop.healthIndex = Math.max(50, activeCoop.healthIndex - 5);
    } else {
      updatedCoop.coopStatus = "Optimal";
      updatedCoop.healthIndex = Math.min(100, activeCoop.healthIndex + 2);
    }

    if (updatedCoop.population < activeCoop.population * 0.95) {
      updatedCoop.coopStatus = "Kritis";
    }

    onUpdateCoop(updatedCoop);

    // Reset simple state
    setMortalityInput("0");
    setFormSuccess("Berhasil merekam log operasional hari ini!");
    setTimeout(() => setFormSuccess(""), 3000);
    setShowLogForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Upper Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-emerald-950 font-display flex items-center gap-2">
            <Feather className="w-5 h-5 text-emerald-600 animate-pulse" />
            Pemantauan Otomatis Kandang
          </h2>
          <p className="text-sm text-gray-500">
            Sensor IoT aktif diperbarui setiap jam. Pastikan iklim ideal terjaga.
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              setShowAddCoopForm(!showAddCoopForm);
              setShowLogForm(false);
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-[#012d1d] px-4 py-2 rounded-lg font-bold text-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            Siklus Baru (Input DOC)
          </button>
          <button
            onClick={() => {
              setTempAdjust(activeCoop.temperature.toString());
              setHumAdjust(activeCoop.humidity.toString());
              setShowLogForm(!showLogForm);
              setShowAddCoopForm(false);
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2 rounded-lg font-medium text-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            Catat Log Sensor & Pakan
          </button>
          <button
            onClick={onResetData}
            title="Reset Data ke Default"
            className="flex items-center justify-center p-2 text-gray-400 hover:text-emerald-700 bg-gray-50 hover:bg-emerald-50 rounded-lg transition border border-gray-100"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Warning Box for Mortality rate check */}
      {coops.some(c => c.coopStatus === "Kritis" || c.healthIndex < 80) && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-4 rounded-xl flex items-start gap-3 select-none">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 animate-bounce" />
          <div>
            <h4 className="font-bold text-sm text-rose-950">🚨 Peringatan Sistem: Tingkat Mortilitas Kritis Beruntun!</h4>
            <p className="text-xs text-rose-800 mt-1 leading-relaxed">
              Ada kandang yang berada dalam kondisi kritis dengan indeks kesehatan di bawah 80%. Direkomendasikan untuk melakukan karantina segera, menaikkan kadar vitamin di nipple drinker dan mengonsultasikan dengan <b>Dokter Chick AI Advisor</b> di menu sebelah kiri.
            </p>
          </div>
        </div>
      )}

      {/* New Coop / DOC cycle Input Form */}
      {showAddCoopForm && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-6 rounded-xl border border-amber-200 shadow-md space-y-4"
        >
          <div>
            <h3 className="font-bold text-emerald-950 font-display flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-amber-500" />
              Pemasukan Siklus Baru (DOC - Day Old Chick)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Daftarkan batch ayam DOC baru yang masuk ke kapasitas kandang Anda.</p>
          </div>
          <form onSubmit={handleAddCoopSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Nama Kandang / ID</label>
              <input 
                type="text" 
                placeholder="e.g. Kandang B-02"
                required
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800 font-medium"
                value={newCoopName}
                onChange={(e) => setNewCoopName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Tipe Ternak</label>
              <select
                className="w-full text-sm p-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-emerald-800"
                value={newCoopType}
                onChange={(e) => setNewCoopType(e.target.value as any)}
              >
                <option value="Broiler">Broiler (Ayam Potong)</option>
                <option value="Layer">Layer (Ayam Petelur)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Populasi Masuk (Ekor DOC)</label>
              <input 
                type="number" 
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                min="100"
                required
                value={newCoopDOC}
                onChange={(e) => setNewCoopDOC(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Kapasitas Maks Kandang</label>
              <input 
                type="number" 
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800 font-mono"
                min="100"
                required
                value={newCoopCapacity}
                onChange={(e) => setNewCoopCapacity(e.target.value)}
              />
            </div>
            <div className="col-span-1 sm:col-span-2 md:col-span-4 flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowAddCoopForm(false)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-650 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-850 text-white font-bold rounded-lg text-sm hover:bg-emerald-950 transition"
              >
                Konfirmasi Masuk DOC
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Log Form Modal / Panel */}
      {showLogForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl border border-emerald-100 shadow-md space-y-4"
        >
          <h3 className="font-bold text-emerald-950 font-display flex items-center gap-2">
            Input Log Manual: {activeCoop.name}
          </h3>
          <form onSubmit={handleLogSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Pakan Dikonsumsi (kg)</label>
              <input 
                type="number" 
                value={feedInput}
                onChange={(e) => setFeedInput(e.target.value)}
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Air Dikonsumsi (Liter)</label>
              <input 
                type="number" 
                value={waterInput}
                onChange={(e) => setWaterInput(e.target.value)}
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Kematian Ayam (Ekor)</label>
              <input 
                type="number" 
                value={mortalityInput}
                onChange={(e) => setMortalityInput(e.target.value)}
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Suhu Udara Sekar (°C)</label>
              <input 
                type="number" 
                step="0.1"
                value={tempAdjust}
                onChange={(e) => setTempAdjust(e.target.value)}
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Kelembapan Udara (%)</label>
              <input 
                type="number" 
                value={humAdjust}
                onChange={(e) => setHumAdjust(e.target.value)}
                className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                min="0"
                max="100"
                required
              />
            </div>
            <div className="sm:col-span-2 md:col-span-5 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLogForm(false)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-800 text-white rounded-lg text-sm font-medium hover:bg-emerald-950 transition"
              >
                Simpan Log
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {formSuccess && (
        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-200 text-sm font-medium">
          {formSuccess}
        </div>
      )}

      {/* Grid List Coops */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {coops.map((coop) => {
          const isActive = coop.id === activeCoopId;
          return (
            <div
              key={coop.id}
              onClick={() => setActiveCoopId(coop.id)}
              className={`p-5 rounded-2xl bg-white border cursor-pointer transition relative overflow-hidden ${
                isActive
                  ? "border-emerald-800 ring-2 ring-emerald-800/10 shadow-md"
                  : "border-gray-200 hover:border-emerald-300 hover:shadow-sm"
              }`}
            >
              {/* Top Accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1.5 ${
                  coop.coopStatus === "Optimal"
                    ? "bg-emerald-600"
                    : coop.coopStatus === "Perlu Perhatian"
                    ? "bg-amber-400"
                    : "bg-rose-500"
                }`}
              />
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-emerald-950 font-display">
                    {coop.name}
                  </h3>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border tracking-wider">
                      {coop.id}
                    </span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border tracking-wider ${getTypeBadge(coop.type)}`}>
                      {coop.type}
                    </span>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${getStatusColor(coop.coopStatus)}`}>
                  {coop.coopStatus}
                </span>
              </div>

              {/* Central Stat metrics */}
              <div className="grid grid-cols-2 gap-4 py-3 bg-gray-50/70 rounded-xl p-3 mb-4">
                <div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-gray-400" />
                    Populasi
                  </div>
                  <div className="text-base font-bold text-gray-900 font-mono">
                    {coop.population.toLocaleString("id-ID")}{" "}
                    <span className="text-xs text-gray-400 font-normal">ekor</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    Umur Siklus
                  </div>
                  <div className="text-base font-bold text-gray-900 font-mono">
                    {coop.ageWeeks}{" "}
                    <span className="text-xs text-gray-400 font-normal">minggu</span>
                  </div>
                </div>
              </div>

              {/* Small Progress indicators */}
              <div className="space-y-2 mt-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Kesehatan Ternak</span>
                  <span className={`font-semibold ${coop.healthIndex > 90 ? "text-emerald-700" : coop.healthIndex > 75 ? "text-amber-700" : "text-rose-700"}`}>
                    {coop.healthIndex}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      coop.healthIndex > 90 
                        ? "bg-emerald-600" 
                        : coop.healthIndex > 75 
                        ? "bg-amber-400" 
                        : "bg-rose-500"
                    }`}
                    style={{ width: `${coop.healthIndex}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Coop Primary Analysis Panel */}
      {activeCoop && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active Sensor Status Card Details */}
          <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-6 lg:col-span-1">
            <div className="border-b border-gray-100 pb-4">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest block">
                Detail Monitoring Real-time
              </span>
              <h3 className="text-lg font-bold text-gray-950 font-display">
                {activeCoop.name}
              </h3>
            </div>

            {/* Dial stats */}
            <div className="grid grid-cols-2 gap-4">
              
              {/* Temperature block */}
              <div className="p-4 bg-orange-50/50 rounded-xl border border-orange-100 flex flex-col items-center text-center">
                <div className="p-2 bg-orange-100 rounded-lg mb-2">
                  <Thermometer className="w-5 h-5 text-orange-600" />
                </div>
                <span className="text-xs text-gray-500">Suhu Udara</span>
                <span className="text-2xl font-bold text-orange-950 font-mono mt-0.5">
                  {activeCoop.temperature}°C
                </span>
                <span className="text-[10px] text-orange-700 mt-1 font-semibold px-2 py-0.5 bg-orange-50 rounded">
                  {activeCoop.temperature >= 24 && activeCoop.temperature <= 28 ? "Sesuai (Ideal)" : "Butuh Ventilasi"}
                </span>
              </div>

              {/* Humidity block */}
              <div className="p-4 bg-sky-50/50 rounded-xl border border-sky-100 flex flex-col items-center text-center">
                <div className="p-2 bg-sky-100 rounded-lg mb-2">
                  <Droplets className="w-5 h-5 text-sky-600" />
                </div>
                <span className="text-xs text-gray-500">Kelembapan</span>
                <span className="text-2xl font-bold text-sky-950 font-mono mt-0.5">
                  {activeCoop.humidity}%
                </span>
                <span className="text-[10px] text-sky-700 mt-1 font-semibold px-2 py-0.5 bg-sky-50 rounded">
                  {activeCoop.humidity >= 50 && activeCoop.humidity <= 70 ? "Kering Ideal" : "Agak Basah"}
                </span>
              </div>

              {/* Water status */}
              <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100 flex flex-col items-center text-center">
                <div className="p-2 bg-teal-100 rounded-lg mb-2">
                  <Droplets className="w-5 h-5 text-teal-600" />
                </div>
                <span className="text-xs text-gray-500">Nipple Drinker</span>
                <span className="text-2xl font-bold text-teal-950 font-mono mt-0.5">
                  {activeCoop.waterLevel}%
                </span>
                <span className="text-[10px] text-teal-700 mt-1 font-semibold px-2 py-0.5 bg-teal-50 rounded">
                  {activeCoop.waterLevel > 60 ? "Cukupan" : "Menipis"}
                </span>
              </div>

              {/* Feed stock status */}
              <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100 flex flex-col items-center text-center">
                <div className="p-2 bg-amber-100 rounded-lg mb-2">
                  <Feather className="w-5 h-5 text-amber-600" />
                </div>
                <span className="text-xs text-gray-500">Sisa Pakan</span>
                <span className="text-xl font-bold text-amber-950 font-mono mt-0.5">
                  {activeCoop.feedRemaining} kg
                </span>
                <span className="text-[10px] text-amber-700 mt-1 font-semibold px-2 py-0.5 bg-amber-50 rounded">
                  {activeCoop.feedRemaining > 200 ? "Aman" : "Isi Ulang Segera"}
                </span>
              </div>

            </div>

            {/* Quick alert recommendations */}
            <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/10 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-850">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Rekomendasi Pintar Hari Ini
              </div>
              <p className="text-xs text-gray-600 leading-relaxed font-sans">
                {activeCoop.temperature > 28 
                  ? "Suhu saat ini melebihi ambang batas ideal (28°C). Disarankan untuk mempercepat sirkulasi udara blower kipas hisap (exhaust blower) dan mengaktifkan water mist cooling."
                  : activeCoop.humidity > 70
                  ? "Sekam sekam nampak lembap. Atur sirkulasi pakan dan ganti sekam penyerap kotoran jika basah untuk menghindari timbunan gas amonia."
                  : "Kondisi kandang saat ini stabil dan optimal. Sangat proporsional untuk memaksimalkan pertumbuhan badan ayam harian."}
              </p>
            </div>

          </div>

          {/* Environmental Chart Data Recharts */}
          <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <div>
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest block">
                  Grafik Sejarah Sensor 24 Jam
                </span>
                <h3 className="text-lg font-bold text-gray-950 font-display">
                  Suhu & Kelembapan Terkini
                </h3>
              </div>
              <span className="text-xs font-mono text-gray-400 bg-gray-50 px-2.5 py-1 rounded border">
                Live IoT Feed
              </span>
            </div>

            {/* Responsive Graph Container */}
            <div className="h-64 sm:h-80 w-full" id="sensor-trends-recharts">
              {activeLogs.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeLogs}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickLine={false} 
                      axisLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0" }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                    <Area 
                      name="Suhu (°C)" 
                      type="monotone" 
                      dataKey="temperature" 
                      stroke="#f97316" 
                      fillOpacity={1} 
                      fill="url(#colorTemp)" 
                      strokeWidth={2}
                    />
                    <Area 
                      name="Kelembapan (%)" 
                      type="monotone" 
                      dataKey="humidity" 
                      stroke="#0284c7" 
                      fillOpacity={1} 
                      fill="url(#colorHum)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col justify-center items-center text-center text-gray-400">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mb-2" />
                  <p className="text-sm">Belum ada rekaman sensor hari ini di {activeCoop.name}.</p>
                  <p className="text-xs mt-1">Gunakan tombol "Catat Log Sensor" untuk mensimulasikan data sensor baru!</p>
                </div>
              )}
            </div>

            {/* Metric Feed Consumed details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div className="p-3.5 bg-gray-50 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 font-sans">Total Pakan Tersalur Hari Ini</div>
                  <div className="text-lg font-bold text-gray-900 font-mono mt-0.5">
                    {activeLogs.reduce((acc, log) => acc + log.feedConsumed, 0)} kg
                  </div>
                </div>
                <Feather className="w-5 h-5 text-gray-400" />
              </div>
              <div className="p-3.5 bg-gray-50 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 font-sans">Angka Kematian Hari Ini</div>
                  <div className="text-lg font-bold text-gray-900 font-mono mt-0.5">
                    {activeLogs.reduce((acc, log) => acc + log.mortality, 0)} ekor
                  </div>
                </div>
                <Trash2 className="w-5 h-5 text-gray-400" />
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
