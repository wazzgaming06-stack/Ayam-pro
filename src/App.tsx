import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Coop, MetricLog, EggLog, Product, Invoice } from "./types";
import { 
  INITIAL_COOPS, INITIAL_PRODUCTS, INITIAL_METRIC_LOGS, 
  HISTORICAL_PRODUCTION_LOGS, INITIAL_INVOICES, loadData, saveData 
} from "./utils/mockData";
import CoopDashboard from "./components/CoopDashboard";
import EggHarvestLogs from "./components/EggHarvestLogs";
import VeterinaryConsultant from "./components/VeterinaryConsultant";
import Marketplace from "./components/Marketplace";
import { 
  LayoutDashboard, Egg, Bot, ShoppingBag, 
  Menu, X, Feather, Activity, HelpCircle, Heart, Shield, Landmark
} from "lucide-react";

export default function App() {
  // Navigation / Tab state
  const [currentView, setCurrentView] = useState<"dashboard" | "eggs" | "veterinarian" | "marketplace">("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Splash/Intro state & simulated progress values
  const [showIntro, setShowIntro] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loadingStage, setLoadingStage] = useState(0);

  const loadingSteps = [
    "Menginisialisasi basis data peternakan...",
    "Mengkalibrasi jaringan sensor IoT kandang...",
    "Sinkronisasi AI Advisor Dokter Chick...",
    "Menyiapkan gerbang pasar & distribusi...",
    "Sistem Terkalibrasi & Siap!"
  ];

  useEffect(() => {
    if (!showIntro) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [showIntro]);

  useEffect(() => {
    if (!showIntro) return;
    const index = Math.min(Math.floor(progress / 20), loadingSteps.length - 1);
    setLoadingStage(index);
  }, [progress, showIntro]);

  // User Persona Simulator Selector state
  const [activePersona, setActivePersona] = useState<"pemilik" | "operator" | "pembeli">("pemilik");

  // Hydrate states from localStorage or defaults
  const [coops, setCoops] = useState<Coop[]>(() => loadData("ch_coops", INITIAL_COOPS));
  const [metricLogs, setMetricLogs] = useState<MetricLog[]>(() => loadData("ch_metric_logs", INITIAL_METRIC_LOGS));
  const [eggLogs, setEggLogs] = useState<EggLog[]>(() => loadData("ch_egg_logs", HISTORICAL_PRODUCTION_LOGS));
  const [products, setProducts] = useState<Product[]>(() => loadData("ch_products", INITIAL_PRODUCTS));
  const [invoices, setInvoices] = useState<Invoice[]>(() => loadData("ch_invoices", INITIAL_INVOICES));
  
  const [activeCoopId, setActiveCoopId] = useState(() => coops[0]?.id || "");

  // Sync to localStorage
  useEffect(() => { saveData("ch_coops", coops); }, [coops]);
  useEffect(() => { saveData("ch_metric_logs", metricLogs); }, [metricLogs]);
  useEffect(() => { saveData("ch_egg_logs", eggLogs); }, [eggLogs]);
  useEffect(() => { saveData("ch_products", products); }, [products]);
  useEffect(() => { saveData("ch_invoices", invoices); }, [invoices]);

  // Handle persona transition routing for best showcase
  const handlePersonaChange = (persona: "pemilik" | "operator" | "pembeli") => {
    setActivePersona(persona);
    if (persona === "pemilik") {
      setCurrentView("dashboard");
    } else if (persona === "operator") {
      setCurrentView("eggs");
    } else if (persona === "pembeli") {
      setCurrentView("marketplace");
    }
  };

  // Handler: Update individual coop metrics
  const hUpdateCoop = (updatedCoop: Coop) => {
    setCoops(coops.map(c => c.id === updatedCoop.id ? updatedCoop : c));
  };

  // Handler: Register/Add a new coop cycle (DOC)
  const hAddCoop = (newCoop: Omit<Coop, "id">) => {
    const formatted: Coop = {
      ...newCoop,
      id: `K0${coops.length + 1}`,
    };
    setCoops([...coops, formatted]);
    setActiveCoopId(formatted.id);
  };

  // Handler: Insert new metric log
  const hAddMetricLog = (newLog: Omit<MetricLog, "id" | "timestamp">) => {
    const formatted: MetricLog = {
      ...newLog,
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    };
    setMetricLogs([...metricLogs, formatted]);
  };

  // Handler: Insert new egg harvest log
  const hAddEggLog = (newLog: Omit<EggLog, "id" | "timestamp">) => {
    const formatted: EggLog = {
      ...newLog,
      id: `egg-${Date.now()}`,
      timestamp: new Date().toLocaleDateString("id-ID", { weekday: "short" }),
    };
    setEggLogs([...eggLogs, formatted]);
  };

  // Handler: Insert new marketplace product
  const hAddProduct = (newProd: Omit<Product, "id" | "soldCount" | "rating">) => {
    const formatted: Product = {
      ...newProd,
      id: `prod-${Date.now()}`,
      soldCount: 0,
      rating: 4.8,
    };
    setProducts([formatted, ...products]);
  };

  // Handler: Edit product stock levels
  const hUpdateProductStock = (prodId: string, newStock: number) => {
    setProducts(products.map(p => p.id === prodId ? { ...p, stock: Math.max(0, newStock) } : p));
  };

  // Handler: Insert new transaction invoice
  const hAddInvoice = (newInv: Invoice) => {
    setInvoices([newInv, ...invoices]);
  };

  // Reset to factory mock state
  const handleResetData = () => {
    if (confirm("Apakah Anda yakin ingin menyetel ulang data operasional Management Ayam Pro kembali ke default?")) {
      setCoops(INITIAL_COOPS);
      setMetricLogs(INITIAL_METRIC_LOGS);
      setEggLogs(HISTORICAL_PRODUCTION_LOGS);
      setProducts(INITIAL_PRODUCTS);
      setInvoices(INITIAL_INVOICES);
      setActiveCoopId(INITIAL_COOPS[0].id);
      setCurrentView("dashboard");
    }
  };

  // Global aggregate metrics calculation
  const totalPoultry = coops.reduce((acc, c) => acc + c.population, 0);
  const layerCoops = coops.filter(c => c.type === "Layer");
  const totalEggsToday = eggLogs
    .filter(log => layerCoops.some(l => l.id === log.coopId))
    .slice(-layerCoops.length) // grab last logs per active layer coop
    .reduce((sum, log) => sum + log.totalHarvested, 0);

  const avgHealthIndex = coops.length > 0
    ? Math.floor(coops.reduce((acc, c) => acc + c.healthIndex, 0) / coops.length)
    : 0;

  if (showIntro) {
    return (
      <div className="fixed inset-0 bg-[#012d1d] text-white flex flex-col items-center justify-center p-6 z-50 overflow-hidden font-sans select-none">
        {/* Animated Background Orbs */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-emerald-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse transition-all duration-1000"></div>

        <div className="max-w-md w-full text-center space-y-8 relative z-10 flex flex-col items-center">
          
          {/* Decorative Animated Feather/Logo */}
          <motion.div
            initial={{ scale: 0.6, rotate: -20, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 10 }}
            className="w-20 h-20 bg-gradient-to-tr from-amber-400 to-[#1b4332] rounded-3xl flex items-center justify-center shadow-2xl border border-emerald-500/20"
          >
            <motion.div
              animate={{ 
                y: [0, -6, 0],
                rotate: [0, 8, -8, 0]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <Feather className="w-10 h-10 text-amber-400" />
            </motion.div>
          </motion.div>

          {/* Slogan and Brand */}
          <div className="space-y-2">
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-extrabold tracking-tight font-display"
            >
              Management <span className="text-amber-400">Ayam Pro</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm text-emerald-300 font-bold uppercase tracking-widest"
            >
              Sistem Operasional &amp; Marketplace Terpadu
            </motion.p>
          </div>

          {/* Loading Console Sim & Interactive Progress */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="w-full bg-[#0d3424] border border-[#1b4332] rounded-2xl p-5 shadow-2xl text-left font-mono text-xs space-y-4 font-normal"
          >
            <div className="flex items-center justify-between border-b border-[#1b4332]/60 pb-2">
              <span className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Inisialisasi Sistem
              </span>
              <span className="text-[10px] text-amber-400 font-bold font-mono">
                {progress}%
              </span>
            </div>

            {/* Dynamic Loading Message */}
            <div className="space-y-1.5 h-16 flex flex-col justify-center">
              <div className="text-emerald-100 flex items-center gap-2 font-medium">
                <span className="text-amber-400">&gt;</span>
                <span>{loadingSteps[loadingStage]}</span>
              </div>
              <div className="text-[10px] text-gray-400 truncate">
                {progress < 100 
                  ? `Loading modules... [PID ${Math.floor(progress * 13 + 1045)}]` 
                  : "Semua sistem berjalan lancar! (Optimal)"
                }
              </div>
            </div>

            {/* Progress Bar Container */}
            <div className="w-full bg-[#031d13] rounded-full h-2 overflow-hidden border border-emerald-900">
              <motion.div 
                className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.1 }}
              />
            </div>
          </motion.div>

          {/* Action buttons with elegant entry animation */}
          <div className="w-full pt-4 min-h-12 flex justify-center">
            {progress >= 100 ? (
              <motion.button
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowIntro(false)}
                className="w-full bg-amber-400 hover:bg-amber-500 text-[#012d1d] font-extrabold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg text-sm cursor-pointer"
              >
                <span>Masuk ke Dashboard</span>
                <Feather className="w-4 h-4 transform rotate-45" />
              </motion.button>
            ) : (
              <button
                type="button"
                onClick={() => setShowIntro(false)}
                className="text-xs text-emerald-300 hover:text-white font-medium underline underline-offset-4 decoration-emerald-500 cursor-pointer transition-colors"
              >
                Lewati Kalibrasi &amp; Masuk
              </button>
            )}
          </div>

          <div className="text-[10px] text-emerald-500 font-mono mt-4">
            Intellectual Property © 2026 Management Ayam Pro
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col md:flex-row antialiased font-sans">
      
      {/* ----------------- SIDEBAR CONTAINER ----------------- */}
      <aside className="hidden md:flex flex-col w-64 bg-[#012d1d] text-white shrink-0 shadow-lg border-r border-[#1b4332] justify-between">
        <div className="space-y-6">
          
          {/* Brand Logo & Slogan */}
          <div className="p-6 border-b border-[#1b4332] flex items-center gap-3">
            <div className="p-2 bg-[#1b4332] text-amber-500 rounded-xl">
              <Feather className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight font-display text-white leading-none">
                Management <span className="text-amber-400">Ayam Pro</span>
              </h1>
              <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-widest block mt-1.5">
                Modern Agriculture
              </span>
            </div>
          </div>

          {/* Nav Items Link list */}
          <div className="px-3 space-y-1">
            <button
              onClick={() => setCurrentView("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                currentView === "dashboard"
                  ? "bg-[#1b4332] text-amber-400 border-l-4 border-amber-400"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-850/30"
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              Sensor & Iklim Kandang
            </button>

            <button
              onClick={() => setCurrentView("eggs")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                currentView === "eggs"
                  ? "bg-[#1b4332] text-amber-400 border-l-4 border-amber-400"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-850/30"
              }`}
            >
              <Egg className="w-4 h-4 shrink-0" />
              Pencatatan Telur (Layer)
            </button>

            <button
              onClick={() => setCurrentView("veterinarian")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                currentView === "veterinarian"
                  ? "bg-[#1b4332] text-amber-400 border-l-4 border-amber-400"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-850/30"
              }`}
            >
              <Bot className="w-4 h-4 shrink-0" />
              Dokter Chick AI Advisor
            </button>

            <button
              onClick={() => setCurrentView("marketplace")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                currentView === "marketplace"
                  ? "bg-[#1b4332] text-amber-400 border-l-4 border-amber-400"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-850/30"
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              Marketplace Hasil Ternak
            </button>
          </div>

        </div>

        {/* Footer Info inside Sidebar */}
        <div className="p-4 border-t border-[#1b4332] space-y-3">
          <div className="flex items-center gap-2 p-3 bg-[#1b4332]/40 rounded-xl border border-[#1b4332]">
            <Activity className="w-4 h-4 text-emerald-300 animate-pulse shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] text-gray-300 font-normal block truncate">Server status</span>
              <span className="text-[11px] font-bold text-white block">Connected (Online)</span>
            </div>
          </div>
          <p className="text-[10px] text-emerald-400 text-center">
            Management Ayam Pro v1.0
          </p>
        </div>
      </aside>

      {/* ----------------- MOBILE NAVIGATION HEADER ----------------- */}
      <header className="md:hidden bg-[#012d1d] text-white p-4 flex justify-between items-center shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <Feather className="w-5 h-5 text-amber-400" />
          <h1 className="text-base font-bold font-display tracking-tight">
            Management <span className="text-amber-400">Ayam Pro</span>
          </h1>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 text-emerald-100 hover:text-white bg-[#1b4332] rounded-lg"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Overlay mobile navigation lists */}
      {mobileMenuOpen && (
        <nav className="md:hidden bg-[#012d1d] text-white border-b border-[#1b4332] px-4 py-3 space-y-1 z-40 relative">
          <button
            onClick={() => { setCurrentView("dashboard"); setMobileMenuOpen(false); }}
            className={`w-full text-left py-2.5 px-3 rounded text-xs font-bold block ${currentView === "dashboard" ? "bg-[#1b4332] text-amber-400" : ""}`}
          >
            Iklim & Sensor Kandang
          </button>
          <button
            onClick={() => { setCurrentView("eggs"); setMobileMenuOpen(false); }}
            className={`w-full text-left py-2.5 px-3 rounded text-xs font-bold block ${currentView === "eggs" ? "bg-[#1b4332] text-amber-400" : ""}`}
          >
            Pencatatan Telur
          </button>
          <button
            onClick={() => { setCurrentView("veterinarian"); setMobileMenuOpen(false); }}
            className={`w-full text-left py-2.5 px-3 rounded text-xs font-bold block ${currentView === "veterinarian" ? "bg-[#1b4332] text-amber-400" : ""}`}
          >
            Dokter Chick AI Advisor
          </button>
          <button
            onClick={() => { setCurrentView("marketplace"); setMobileMenuOpen(false); }}
            className={`w-full text-left py-2.5 px-3 rounded text-xs font-bold block ${currentView === "marketplace" ? "bg-[#1b4332] text-amber-400" : ""}`}
          >
            Marketplace Hasil Ternak
          </button>
        </nav>
      )}

      {/* ----------------- MAIN VIEW CONTENT CONTAINER ----------------- */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Global Statistics Banner Top Bar */}
        <div className="bg-white border-b border-gray-150 py-4 px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 select-none shrink-0 shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-gray-900 font-display">
              {currentView === "dashboard" && "Dashboard Monitoring"}
              {currentView === "eggs" && "Manajemen Panen Telur"}
              {currentView === "veterinarian" && "Asisten Kesehatan Veteriner"}
              {currentView === "marketplace" && "Marketplace & Distribusi"}
            </h1>
            <p className="text-xs text-gray-400">Selamat bekerja! Pantau parameter fisik kandang secara berkala.</p>
          </div>

          <div className="flex gap-4 w-full md:w-auto overflow-x-auto pb-1">
            {/* Widget 1 */}
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 shrink-0">
              <div className="p-1.5 bg-emerald-50 text-[#1b4332] rounded-lg">
                <Shield className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <span className="text-[10px] text-gray-400 block font-semibold uppercase">Total Ayam Hidup</span>
                <span className="text-sm font-bold text-gray-900 font-mono">
                  {totalPoultry.toLocaleString("id-ID")}{" "}
                  <span className="text-[10px] font-normal text-gray-500 font-sans">ekor</span>
                </span>
              </div>
            </div>

            {/* Widget 2 */}
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 shrink-0">
              <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                <Egg className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <span className="text-[10px] text-gray-400 block font-semibold uppercase">Hasil Telur Hari Ini</span>
                <span className="text-sm font-bold text-gray-900 font-mono">
                  {totalEggsToday ? totalEggsToday.toLocaleString("id-ID") : "2.725"}{" "}
                  <span className="text-[10px] font-normal text-gray-500 font-sans">butir</span>
                </span>
              </div>
            </div>

            {/* Widget 3 */}
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 shrink-0">
              <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                <Heart className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <span className="text-[10px] text-gray-400 block font-semibold uppercase">Indeks Kesehatan</span>
                <span className="text-sm font-bold text-gray-900 font-mono">
                  {avgHealthIndex}%{" "}
                  <span className="text-[10px] font-normal text-emerald-600 font-sans">Sehat</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ROLE SIMULATOR BAR */}
        <div className="bg-emerald-50/50 border-b border-[#a3e635]/10 py-3 px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-emerald-950 font-sans shadow-sm select-none">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase bg-emerald-800 text-white px-2 py-0.5 rounded tracking-wider shrink-0 shadow-sm">
              Simulator Peran
            </span>
            <p className="text-xs text-emerald-900 font-medium hidden sm:inline">
              Pilih profil pengguna untuk melihat alur fitur yang dirancang khusus:
            </p>
          </div>
          <div className="flex bg-white p-1 rounded-xl border border-emerald-200 shadow-sm gap-1 w-full md:w-auto">
            <button
              onClick={() => handlePersonaChange("pemilik")}
              className={`flex-1 md:flex-none text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activePersona === "pemilik" 
                  ? "bg-[#012d1d] text-amber-400 scale-[1.02] border-l-2 border-amber-400" 
                  : "text-gray-600 hover:text-emerald-950 hover:bg-emerald-50/50"
              }`}
            >
              👑 Pemilik (Admin)
            </button>
            <button
              onClick={() => handlePersonaChange("operator")}
              className={`flex-1 md:flex-none text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activePersona === "operator" 
                  ? "bg-amber-500 text-[#012d1d] shadow-sm scale-[1.02]" 
                  : "text-gray-600 hover:text-emerald-950 hover:bg-emerald-50/50"
              }`}
            >
              🧑‍🌾 Operator Kandang
            </button>
            <button
              onClick={() => handlePersonaChange("pembeli")}
              className={`flex-1 md:flex-none text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activePersona === "pembeli" 
                  ? "bg-blue-600 text-white shadow-sm scale-[1.02]" 
                  : "text-gray-600 hover:text-blue-900 hover:bg-emerald-50/50"
              }`}
            >
              🛒 Pembeli (Konsumen)
            </button>
          </div>
        </div>

        {/* PERSONALIZED ONBOARDING GUIDE CARD */}
        <motion.div
          key={activePersona}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-6 mt-4 p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none bg-white shadow-sm border-gray-150"
        >
          <div className="flex gap-3">
            <span className="text-2xl mt-0.5 shrink-0">
              {activePersona === "pemilik" && "👑"}
              {activePersona === "operator" && "🧑‍🌾"}
              {activePersona === "pembeli" && "🛒"}
            </span>
            <div>
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">
                {activePersona === "pemilik" && "Akses Utama: Pemilik / Peternak"}
                {activePersona === "operator" && "Akses Kerja: Pekerja Kandang / Operator"}
                {activePersona === "pembeli" && "Akses Publik: Pembeli Grosir & Restoran"}
              </span>
              <p className="text-xs font-medium text-emerald-950 mt-1 leading-relaxed">
                {activePersona === "pemilik" && "Memantau grafik kesehatan terintegrasi IoT, analisis sebaran kualitas telur harian, serta konfirmasi nota order penjualan (Invoices)."}
                {activePersona === "operator" && "Mencatat harian pakan habis, jumlah ayam mati, sensor kelembapan manual, serta rekap harian panen telur di kandang Layer."}
                {activePersona === "pembeli" && "Mencari pasokan karkas ayam segar berkualitas tinggi, ayam broiler hidup, telur layer baru, atau pupuk organik langsung dari kandang."}
              </p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">Panduan Peran:</span>
            {activePersona === "pemilik" && (
              <span className="text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-250 font-bold px-2.5 py-1 rounded-lg">
                Pantau FCR & Audit Invoice 📊
              </span>
            )}
            {activePersona === "operator" && (
              <span className="text-[11px] bg-amber-50 text-amber-800 border border-amber-250 font-bold px-2.5 py-1 rounded-lg animate-pulse">
                Input Panen Telur & Log Pakan Baru 🐣
              </span>
            )}
            {activePersona === "pembeli" && (
              <span className="text-[11px] bg-blue-50 text-blue-800 border border-blue-250 font-bold px-2.5 py-1 rounded-lg">
                Tambah Keranjang & Order Cashless 🛒
              </span>
            )}
          </div>
        </motion.div>

        {/* Dynamic Inner Router Views */}
        <section className="flex-1 p-6 overflow-y-auto max-w-7xl w-full mx-auto">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {currentView === "dashboard" && (
              <CoopDashboard
                coops={coops}
                metricLogs={metricLogs}
                activeCoopId={activeCoopId}
                setActiveCoopId={setActiveCoopId}
                onUpdateCoop={hUpdateCoop}
                onAddMetricLog={hAddMetricLog}
                onResetData={handleResetData}
                onAddCoop={hAddCoop}
              />
            )}

            {currentView === "eggs" && (
              <EggHarvestLogs
                coops={coops}
                eggLogs={eggLogs}
                onAddEggLog={hAddEggLog}
              />
            )}

            {currentView === "veterinarian" && (
              <VeterinaryConsultant
                coops={coops}
                activeCoopId={activeCoopId}
              />
            )}

            {currentView === "marketplace" && (
              <Marketplace
                products={products}
                invoices={invoices}
                onAddProduct={hAddProduct}
                onUpdateProductStock={hUpdateProductStock}
                onAddInvoice={hAddInvoice}
              />
            )}
          </motion.div>
        </section>

      </main>
    </div>
  );
}
