import React, { useState, useEffect, useRef } from "react";
import { Coop, ChatMessage } from "../types";
import { 
  Send, Bot, User, Sparkles, AlertCircle, Thermometer, 
  Droplets, RefreshCw, Star, Info, HelpCircle 
} from "lucide-react";
import { motion } from "motion/react";

interface VeterinaryConsultantProps {
  coops: Coop[];
  activeCoopId: string;
}

const STARTER_PROMPTS = [
  "Bagaimana cara menekan tingkat kematian (mortalitas) pada ayam broiler saat suhu di atas 30°C?",
  "Apa tanda-tanda klinis penyakit Tetelo (Newcastle Disease) dan bagaimana pencegahan vaksinnya?",
  "Berapa rasio feed conversion (FCR) ideal untuk ayam broiler umur 4 minggu?",
  "Rekomendasi ramuan pakan alternatif kaya karbohidrat dan protein tinggi yang aman di kantong.",
];

export default function VeterinaryConsultant({
  coops,
  activeCoopId,
}: VeterinaryConsultantProps) {
  const activeCoop = coops.find((c) => c.id === activeCoopId) || coops[0];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chat history or set initial greeting on load
  useEffect(() => {
    const defaultGreeting: ChatMessage = {
      id: "greet-1",
      role: "assistant",
      content: `Selamat datang di **Dokter Chick AI Advisor**! 🐣\n\nSaya adalah asisten khusus kesehatan ternak dan efisiensi kandang untuk **Management Ayam Pro**.\n\nSaat ini, saya terhubung dengan sensor **${activeCoop?.name || "Kandang Anda"}** (${activeCoop?.temperature}°C, ${activeCoop?.humidity}% kelembapan).\n\nSilakan tanyakan mengenai penanganan penyakit, formulasi pakan, jadwal vaksinasi, atau klik pertanyaan cepat di bawah!`,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([defaultGreeting]);
  }, [activeCoopId]);

  // Scroll to bottom logically
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setErrorStatus("");

    try {
      const response = await fetch("/api/ai/advise", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          currentCoopContext: activeCoop ? {
            id: activeCoop.id,
            name: activeCoop.name,
            temperature: activeCoop.temperature,
            humidity: activeCoop.humidity,
            population: activeCoop.population,
            feedRemaining: activeCoop.feedRemaining,
            cycleDay: activeCoop.cycleDay,
          } : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghubungi Dokter Chick AI.");
      }

      const botMsg: ChatMessage = {
        id: `msg-bot-${Date.now()}`,
        role: "assistant",
        content: data.text,
        timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorStatus(err.message || "Gagal menghubungi asisten AI.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 select-none">
      
      {/* Diagnostics / Active Context Side Panel */}
      <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm lg:col-span-1 space-y-4">
        <div>
          <span className="text-[10px] bg-emerald-50 text-emerald-800 border-emerald-100 rounded px-2.5 py-1 uppercase font-bold tracking-wider">
            IoT Context Synced
          </span>
          <h3 className="font-bold text-gray-900 mt-2 font-display">Data Sensor Dokter Chick</h3>
          <p className="text-xs text-gray-400 mt-0.5">Diagnosa dipersonalakan dengan status kandang terpilih.</p>
        </div>

        {activeCoop ? (
          <div className="space-y-3 pt-2">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
              <span className="text-xs font-bold text-gray-800 tracking-wide block truncate">
                {activeCoop.name}
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                  <span>Suhu: <b>{activeCoop.temperature}°C</b></span>
                </div>
                <div className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  <span>Kelembapan: <b>{activeCoop.humidity}%</b></span>
                </div>
              </div>
            </div>

            <div className="p-3 text-xs bg-emerald-50/40 text-emerald-950 border border-emerald-100 rounded-xl space-y-1">
              <span className="font-bold block">Status Kesehatan: {activeCoop.healthIndex}%</span>
              <p className="text-gray-600 font-sans leading-relaxed">
                Rasio kelembapan <b>{activeCoop.humidity}%</b> ideal untuk ayam broiler berumur perkiraan 4-6 minggu. Dokter Chick akan otomatis memakai data sensor ini saat memberikan instruksi penanganan.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-400 font-sans">Belum ada kandang aktif yang terpilih.</p>
        )}

        {/* Informative Disclaimer */}
        <div className="p-3.5 bg-amber-50 rounded-xl text-[11px] text-amber-900 border border-amber-200 leading-relaxed flex gap-2">
          <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p>
            <b>Saran Dokter AI</b> bersifat edukasi medis peternakan primer. Bila terjadi wabah besar, segera hubungi dinas pertanian daerah Anda.
          </p>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-sm lg:col-span-3 flex flex-col h-[600px] overflow-hidden">
        
        {/* Chat Header */}
        <div className="bg-emerald-900 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-800 rounded-xl">
              <Bot className="w-5 h-5 text-amber-400 animate-bounce" />
            </div>
            <div>
              <h3 className="font-bold font-display text-sm tracking-wide">
                Dokter Chick AI
              </h3>
              <span className="text-[10px] text-emerald-300 font-medium tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Veterinary & Farm Optimization Specialist
              </span>
            </div>
          </div>
          <span className="text-xs text-emerald-100 font-mono px-2 py-0.5 bg-emerald-800 rounded">
            Gemini 3.5 Flash
          </span>
        </div>

        {/* Chat History Flow */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          {messages.map((m) => {
            const isBot = m.role === "assistant";
            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  isBot ? "mr-auto" : "ml-auto flex-row-reverse"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`p-2 rounded-xl shrink-0 h-9 w-9 flex items-center justify-center ${
                    isBot ? "bg-emerald-50 text-emerald-800 border border-emerald-100" : "bg-emerald-900 text-white"
                  }`}
                >
                  {isBot ? <Bot className="w-4 h-4 text-emerald-700" /> : <User className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed border ${
                    isBot
                      ? "bg-white text-gray-800 border-gray-200 shadow-sm rounded-tl-none font-sans"
                      : "bg-emerald-800 text-white border-emerald-900 rounded-tr-none"
                  }`}
                >
                  {/* Process Markdown-like values if any */}
                  <div className="whitespace-pre-line prose max-w-none">
                    {m.content}
                  </div>
                  <span
                    className={`text-[9px] block text-right mt-1.5 ${
                      isBot ? "text-gray-400" : "text-emerald-300"
                    }`}
                  >
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Loading bubble status */}
          {loading && (
            <div className="flex gap-3 max-w-[85%] mr-auto">
              <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl h-9 w-9 flex items-center justify-center border border-emerald-100">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3.5 bg-white text-gray-500 rounded-2xl rounded-tl-none border border-gray-200 shadow-sm text-xs flex items-center gap-2">
                <Spinner /> Dokter Chick sedang meninjau sensor kandang Anda...
              </div>
            </div>
          )}

          {errorStatus && (
            <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorStatus}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Starter Prompts helper */}
        {messages.length <= 1 && (
          <div className="p-3 border-t border-gray-100 bg-white/90">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider flex items-center gap-1 mb-2">
              <HelpCircle className="w-3.5 h-3.5 text-gray-400" /> Pertanyaan Populer:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STARTER_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="p-2 text-left text-xs bg-gray-50 border border-gray-250 hover:border-emerald-700 hover:bg-emerald-50/15 rounded-lg text-emerald-950 transition font-sans"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar Form */}
        <form
          onSubmit={handleFormSubmit}
          className="p-3 border-t border-gray-150 bg-white flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder={`Konsultasikan masalah ${activeCoop?.name || ''} dengan Dokter Chick...`}
            className="flex-1 bg-gray-50 border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-emerald-800 transition disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="bg-emerald-800 hover:bg-emerald-900 text-white p-2.5 rounded-xl transition disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4 text-emerald-700" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}
