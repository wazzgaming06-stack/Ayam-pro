export interface Coop {
  id: string;
  name: string;
  type: "Broiler" | "Layer" | "Breeder";
  population: number;
  maxCapacity: number;
  ageWeeks: number;
  healthIndex: number; // 0-100%
  temperature: number; // in Celsius
  humidity: number; // in percentage
  waterLevel: number; // in percentage
  feedRemaining: number; // in kg
  cycleDay: number;
  coopStatus: "Optimal" | "Perlu Perhatian" | "Kritis";
}

export interface MetricLog {
  id: string;
  timestamp: string;
  coopId: string;
  temperature: number;
  humidity: number;
  feedConsumed: number; // kg
  waterConsumed: number; // liters
  mortality: number; // deaths
}

export interface EggLog {
  id: string;
  timestamp: string;
  coopId: string;
  gradeA: number;
  gradeB: number;
  gradeC: number;
  broken: number;
  totalHarvested: number;
}

export interface HealthLog {
  id: string;
  timestamp: string;
  coopId: string;
  event: string; // e.g., "Vaksinasi ND", "Pemberian Vitamin B-Complex"
  vaccineType?: string;
  notifiedBy: string;
  notes: string;
}

export interface Product {
  id: string;
  name: string;
  category: "Ayam Hidup" | "Karkas Ayam" | "Telur Ayam" | "Pupuk & Olahan";
  price: number; // in IDR
  unit: string; // e.g., "kg", "ekor", "butir", "karung", "boks"
  stock: number;
  soldCount: number;
  description: string;
  imageUrl: string;
  rating: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Invoice {
  id: string;
  date: string;
  customerName: string;
  customerPhone: string;
  address: string;
  items: { productName: string; quantity: number; price: number; unit: string }[];
  totalAmount: number;
  deliveryFee: number;
  grandTotal: number;
  paymentMethod: string;
  status: "Menunggu Pembayaran" | "Diproses" | "Dikirim" | "Selesai";
  trackingNumber?: string;
  deliveryType: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
