import React, { useState } from "react";
import { Coop, EggLog } from "../types";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import { 
  Egg, Plus, Star, Award, TrendingUp, AlertCircle, Heart 
} from "lucide-react";
import { motion } from "motion/react";

interface EggHarvestLogsProps {
  coops: Coop[];
  eggLogs: EggLog[];
  onAddEggLog: (log: Omit<EggLog, "id" | "timestamp">) => void;
}

export default function EggHarvestLogs({
  coops,
  eggLogs,
  onAddEggLog,
}: EggHarvestLogsProps) {
  const layerCoops = coops.filter((c) => c.type === "Layer");
  const [selectedCoopId, setSelectedCoopId] = useState(layerCoops[0]?.id || "");
  const [showForm, setShowForm] = useState(false);

  // Form input states
  const [gradeA, setGradeA] = useState("1900");
  const [gradeB, setGradeB] = useState("600");
  const [gradeC, setGradeC] = useState("120");
  const [broken, setBroken] = useState("10");

  const [formSuccess, setFormSuccess] = useState("");

  const handleHarvestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoopId) return;

    const valA = parseInt(gradeA) || 0;
    const valB = parseInt(gradeB) || 0;
    const valC = parseInt(gradeC) || 0;
    const valBroken = parseInt(broken) || 0;

    onAddEggLog({
      coopId: selectedCoopId,
      gradeA: valA,
      gradeB: valB,
      gradeC: valC,
      broken: valBroken,
      totalHarvested: valA + valB + valC + valBroken,
    });

    setFormSuccess("Laporan panen harian berhasil disimpan!");
    setTimeout(() => setFormSuccess(""), 3000);
    setShowForm(false);
  };

  const filteredLogs = eggLogs.filter((l) => l.coopId === selectedCoopId);

  // Analyze yields
  const latestLog = filteredLogs[filteredLogs.length - 1];
  const totalEggs = filteredLogs.reduce((acc, log) => acc + log.totalHarvested, 0);
  const totalA = filteredLogs.reduce((acc, log) => acc + log.gradeA, 0);
  const totalBroken = filteredLogs.reduce((acc, log) => acc + log.broken, 0);

  const avgHarvest = filteredLogs.length > 0 
    ? Math.floor(totalEggs / filteredLogs.length) 
    : 0;

  const pctGradeA = totalEggs > 0 
    ? ((totalA / totalEggs) * 100).toFixed(1) 
    : "0";

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-emerald-950 font-display flex items-center gap-2">
            <Egg className="w-5 h-5 text-amber-500" />
            Pencatatan & Manajemen Hasil Telur
          </h2>
          <p className="text-sm text-gray-500">
            Kalkulasi kualitas panen layer (Grade A/B/C) harian serta evaluasi mutu pakan.
          </p>
        </div>
        {layerCoops.length > 0 && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-emerald-950 px-4 py-2 rounded-lg font-bold text-sm transition"
          >
            <Plus className="w-4 h-4" />
            Catat Hasil Panen Baru
          </button>
        )}
      </div>

      {layerCoops.length === 0 ? (
        <div className="bg-amber-50 rounded-xl p-6 text-center border border-amber-200">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <h3 className="font-bold text-emerald-950">Tidak ada Kandang Bertelur (Layer)</h3>
          <p className="text-sm text-gray-600 mt-1 max-w-md mx-auto">
            Hanya kandang yang bertipe "Layer" yang dapat dicatat hasil telurnya. Silakan ganti tipe kandang atau tambahkan kandang bertipe Layer di menu dashboard utama.
          </p>
        </div>
      ) : (
        <>
          {/* Dropdown Selector Coop */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Pilih Kandang Layer:</span>
            <select
              value={selectedCoopId}
              onChange={(e) => setSelectedCoopId(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg p-1.5 focus:outline-emerald-800 font-medium text-emerald-950 bg-gray-50 cursor-pointer"
            >
              {layerCoops.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {showForm && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-6 rounded-xl border border-amber-100 shadow-md space-y-4"
            >
              <h3 className="font-bold text-emerald-950 font-display flex items-center gap-2">
                Log Panen Baru - {layerCoops.find(c => c.id === selectedCoopId)?.name}
              </h3>
              <form onSubmit={handleHarvestSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Grade A (Butir / Kg)</label>
                  <input
                    type="number"
                    value={gradeA}
                    onChange={(e) => setGradeA(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                    min="0"
                    required
                  />
                  <p className="text-[10px] text-gray-450 mt-1">Sempurna, tanpa retak, warna cerah.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Grade B (Butir / Kg)</label>
                  <input
                    type="number"
                    value={gradeB}
                    onChange={(e) => setGradeB(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                    min="0"
                    required
                  />
                  <p className="text-[10px] text-gray-450 mt-1">Agak kasar atau lonjong.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Grade C (Butir / Kg)</label>
                  <input
                    type="number"
                    value={gradeC}
                    onChange={(e) => setGradeC(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                    min="0"
                    required
                  />
                  <p className="text-[10px] text-gray-450 mt-1">Kecil atau permukaan keriput.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Pecah / Gagal (Butir)</label>
                  <input
                    type="number"
                    value={broken}
                    onChange={(e) => setBroken(e.target.value)}
                    className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:outline-emerald-800 animate-pulse bg-rose-50 border-rose-100 text-rose-850"
                    min="0"
                    required
                  />
                  <p className="text-[10px] text-rose-500 mt-1">Cangkang retak/pecah sebelum panen.</p>
                </div>
                <div className="col-span-2 md:col-span-4 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-850 text-white rounded-lg text-sm font-bold hover:bg-emerald-950 transition"
                  >
                    Simpan Laporan Panen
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

          {/* Productivity metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 block font-semibold">Total Panen Terakumulasi</span>
                <span className="text-2xl font-bold text-emerald-950 font-mono block mt-1">
                  {totalEggs.toLocaleString("id-ID")}{" "}
                  <span className="text-xs text-gray-500 font-normal font-sans">butir</span>
                </span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold inline-block mt-2">
                  Kualitas Prima
                </span>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 block font-semibold">Rata-rata Harian</span>
                <span className="text-2xl font-bold text-amber-950 font-mono block mt-1">
                  {avgHarvest.toLocaleString("id-ID")}{" "}
                  <span className="text-xs text-gray-500 font-normal font-sans">butir/hari</span>
                </span>
                <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold inline-block mt-2">
                  {pctGradeA}% Grade A Segar
                </span>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <Star className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 block font-semibold">Kadar Telur Rusak (Pecah)</span>
                <span className="text-2xl font-bold text-rose-950 font-mono block mt-1">
                  {totalBroken.toLocaleString("id-ID")}{" "}
                  <span className="text-xs text-gray-500 font-normal font-sans">butir</span>
                </span>
                <span className="text-[10px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-semibold inline-block mt-2">
                  Minimalkan sekam basah
                </span>
              </div>
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                <Award className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Recharts Bar Egg yields breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm lg:col-span-2 space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="font-bold text-emerald-950 font-display">Grafik Sebaran Kualitas Telur Mingguan</h3>
                <p className="text-xs text-gray-400 mt-0.5">Membandingkan Grade A, Grade B, dan Grade C harian.</p>
              </div>

              <div className="h-72 w-full" id="egg-quality-recharts">
                {filteredLogs.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={filteredLogs}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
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
                      <Bar name="Grade A" dataKey="gradeA" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar name="Grade B" dataKey="gradeB" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar name="Grade C" dataKey="gradeC" fill="#a855f7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-center text-gray-400">
                    <Egg className="w-8 h-8 text-amber-500 mb-2" />
                    <p className="text-sm">Belum ada data panen telur.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Audit Tips from Dokter Chick */}
            <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm lg:col-span-1 space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="font-bold text-emerald-950 font-display flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  Tips Nutrisi Cangkang
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">Berdasarkan rasio kualitas telur.</p>
              </div>

              <div className="space-y-4 text-xs text-gray-650 font-sans leading-relaxed">
                <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100">
                  <h4 className="font-bold text-emerald-900 mb-1">Cangkang Retak Berlebih?</h4>
                  <p>
                    Jika telur pecah di kandang melampaui 1,5% dari total produksi harian, periksa asupan Kalsium (Ca) dan Fosfor (P) pakan. Campurkan tepung kulit kerang untuk asupan kalsium koheren.
                  </p>
                </div>

                <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                  <h4 className="font-bold text-purple-900 mb-1">Meningkatkan Ukuran Telur</h4>
                  <p>
                    Telur Grade C yang terlalu tinggi biasanya terjadi pada awal siklus layer atau karena kekurangan asam linoleat. Tambahkan sedikit suplemen asam lemak nabati kualitas super.
                  </p>
                </div>

                <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                  <h4 className="font-bold text-emerald-905 mb-1">Kebersihan Pad / Dudukan</h4>
                  <p>
                    Bersihkan alas penampung bertelur secara steril setiap 2 hari guna menjamin permukaan luar telur bebas bercak kohe dan bakteri Salmonella.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
