import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables early
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini SDK with telemetry header
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not defined.");
}

// Support parsing JSON bodies
app.use(express.json());

// API: Health probe
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    aiConfigured: !!ai,
  });
});

// API: Gemini Poultry Assistant Consultation
app.post("/api/ai/advise", async (req, res) => {
  try {
    const { messages, currentCoopContext } = req.body;

    if (!ai) {
      return res.status(503).json({
        error: "Internal Server Error",
        message: "Asisten AI belum terkonfigurasi. Silakan periksa kunci API di panel Secrets.",
      });
    }

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "Bad Request",
        message: "Riwayat percakapan tidak valid.",
      });
    }

    // Format chat contents according to Google GenAI structure
    // Translate the simple array format to contents structure
    const systemInstruction = 
      "Anda adalah Dokter Chick, asisten AI ahli kedokteran hewan dan manajemen peternakan ayam modern di Indonesia (Management Ayam Pro).\n" +
      "Tugas Anda adalah memberikan saran praktis, akurat, dan profesional untuk peternak mengenai kesehatan ayam, " +
      "jadwal vaksinasi, formulasi pakan alternatif bernutrisi tinggi (hemat biaya), efisiensi kandang (suhu, kelembapan, sanitasi), " +
      "penanganan penyakit (ND/Tetelo, Flu Burung, CRD, Berak Kapur), serta strategi pemasaran hasil ternak.\n\n" +
      "Jika peternak memberikan data kandang (Coop Context), formulasikan saran yang disesuaikan dengan data nyata mereka saat ini.\n" +
      "Gunakan bahasa Indonesia yang ramah, sopan, komunikatif, mudah dipahami peternak lokal, dan gunakan format markdown yang sangat rapi (bolding, bullet points, tabel jika dibutuhkan). Dan singkat jika perlu, jangan terlalu panjang.";

    // Convert messages to history structures for generateContent
    // Since we're doing a chat session, we can prepare the chat contents array:
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content || m.text }],
    }));

    // Append context of the current coop if it's the last user message or inside the prompt to make it highly grounded
    if (currentCoopContext && contents.length > 0) {
      const lastMsg = contents[contents.length - 1];
      if (lastMsg.role === "user") {
        lastMsg.parts[0].text = 
          `[Data Sensor Kandang Aktif:\n` +
          `- ID Kandang: ${currentCoopContext.id || "Kandang-A"}\n` +
          `- Suhu: ${currentCoopContext.temperature || 28}°C (Ideal: 24-28°C)\n` +
          `- Kelembapkan: ${currentCoopContext.humidity || 70}% (Ideal: 50-70%)\n` +
          `- Jumlah Ayam: ${currentCoopContext.population || 500} ekor\n` +
          `- Sisa Pakan: ${currentCoopContext.feedRemaining || 120} kg\n` +
          `- Hari Siklus: Hari ke-${currentCoopContext.cycleDay || 14}]\n\n` +
          `Pertanyaan Peternak:\n${lastMsg.parts[0].text}`;
      }
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text || "Tidak ada respon dari asisten AI.",
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "Gemini Service Failure",
      message: error.message || "Gagal menghubungi layanan kecerdasan buatan.",
    });
  }
});

// Configure Vite middleware or static serving depending on environment
async function setupViteOrStatic() {
  if (process.env.NODE_ENV !== "production") {
    const viteOption = {
      server: { middlewareMode: true },
      appType: "spa" as const,
    };
    const vite = await createViteServer(viteOption);
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static files in production from: ${distPath}`);
  }
}

setupViteOrStatic().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Management Ayam Pro full-stack server running on http://0.0.0.0:${PORT}`);
  });
});
