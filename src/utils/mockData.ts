import { Coop, Product, MetricLog, EggLog, HealthLog, Invoice } from "../types";

export const INITIAL_COOPS: Coop[] = [
  {
    id: "coop-01",
    name: "Kandang Broiler Berkah 01",
    type: "Broiler",
    population: 4850,
    maxCapacity: 5000,
    ageWeeks: 4,
    healthIndex: 96,
    temperature: 26.5,
    humidity: 62,
    waterLevel: 78,
    feedRemaining: 420,
    cycleDay: 25,
    coopStatus: "Optimal",
  },
  {
    id: "coop-02",
    name: "Kandang Layer Sukses 02",
    type: "Layer",
    population: 2950,
    maxCapacity: 3000,
    ageWeeks: 22,
    healthIndex: 92,
    temperature: 25.2,
    humidity: 68,
    waterLevel: 85,
    feedRemaining: 680,
    cycleDay: 154,
    coopStatus: "Optimal",
  },
  {
    id: "coop-03",
    name: "Kandang Breeder Mandiri 03",
    type: "Breeder",
    population: 1420,
    maxCapacity: 1500,
    ageWeeks: 35,
    healthIndex: 78,
    temperature: 29.1,
    humidity: 74,
    waterLevel: 45,
    feedRemaining: 180,
    cycleDay: 245,
    coopStatus: "Perlu Perhatian",
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-01",
    name: "Daging Ayam Karkas Segar (Utuh)",
    category: "Karkas Ayam",
    price: 36500,
    unit: "kg",
    stock: 250,
    soldCount: 148,
    description: "Daging ayam karkas segar berkualitas premium, dipotong harian sesuai syariat Islam, hygienis, bebas formalin dan bahan pengawet lainnya. Cocok untuk konsumsi rumah tangga, katering, maupun warung makan.",
    imageUrl: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=600",
    rating: 4.8,
  },
  {
    id: "prod-02",
    name: "Ayam Broiler Hidup (Grade A)",
    category: "Ayam Hidup",
    price: 23000,
    unit: "ekor",
    stock: 1200,
    soldCount: 840,
    description: "Ayam broiler hidup bobot prima berkisar antara 1.6 kg hingga 2.2 kg per ekor. Dipelihara dengan biosekuriti ketat, pakan premium, serta bebas residu antibiotik berbahaya.",
    imageUrl: "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&q=80&w=600",
    rating: 4.7,
  },
  {
    id: "prod-03",
    name: "Telur Ayam Negeri Fresh Harian",
    category: "Telur Ayam",
    price: 27000,
    unit: "kg",
    stock: 180,
    soldCount: 320,
    description: "Telur ayam segar langsung dipanen hari ini dari Kandang Layer Sukses 02. Kulit cokelat kokoh berseri, kuning telur tebal berisi, kaya nutrisi, terjamin orisinalitasnya dan tidak disimpan lama di gudang.",
    imageUrl: "https://images.unsplash.com/photo-1516448424440-9dbca97779c1?auto=format&fit=crop&q=80&w=600",
    rating: 4.9,
  },
  {
    id: "prod-04",
    name: "Telur Ayam Kampung Asli (Organik)",
    category: "Telur Ayam",
    price: 3200,
    unit: "butir",
    stock: 500,
    soldCount: 420,
    description: "Telur organik asli hasil kawin alami ayam kampung breeder kami. Kuning telur pekat berwarna oranye khas, sangat berkhasiat untuk jamu, kebugaran, balita, serta ibu hamil.",
    imageUrl: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&q=80&w=600",
    rating: 4.9,
  },
  {
    id: "prod-05",
    name: "Pupuk Organik Padat Kohe Fermentasi",
    category: "Pupuk & Olahan",
    price: 15000,
    unit: "karung",
    stock: 300,
    soldCount: 195,
    description: "Kotoran hewan (kohe) ayam murni yang telah difermentasi dengan EM4 selama berminggu-minggu hingga matang sempurna, tidak berbau menyengat, bebas patogen, sangat baik untuk menyuburkan tanah pertanian dan sayuran.",
    imageUrl: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=600",
    rating: 4.6,
  },
  {
    id: "prod-06",
    name: "Ayam Kampung Hidup Premium",
    category: "Ayam Hidup",
    price: 65000,
    unit: "ekor",
    stock: 80,
    soldCount: 65,
    description: "Ayam kampung asli berumur berkisar 4-5 bulan, dibesarkan secara semi-bebas dengan pakan dedak fermentasi alami. Memiliki gurih daging yang otentik dan tekstur yang pas dibikin soto maupun opor.",
    imageUrl: "https://images.unsplash.com/photo-1569254994521-ddb5a3088399?auto=format&fit=crop&q=80&w=600",
    rating: 4.8,
  },
];

export const INITIAL_METRIC_LOGS: MetricLog[] = [
  { id: "log-1", timestamp: "08:00", coopId: "coop-01", temperature: 25.8, humidity: 65, feedConsumed: 85, waterConsumed: 210, mortality: 0 },
  { id: "log-2", timestamp: "10:00", coopId: "coop-01", temperature: 26.5, humidity: 62, feedConsumed: 95, waterConsumed: 230, mortality: 0 },
  { id: "log-3", timestamp: "12:00", coopId: "coop-01", temperature: 27.2, humidity: 60, feedConsumed: 110, waterConsumed: 250, mortality: 1 },
  { id: "log-4", timestamp: "14:00", coopId: "coop-01", temperature: 28.0, humidity: 58, feedConsumed: 120, waterConsumed: 270, mortality: 0 },
  { id: "log-5", timestamp: "16:00", coopId: "coop-01", temperature: 27.5, humidity: 61, feedConsumed: 90, waterConsumed: 240, mortality: 0 },
  { id: "log-6", timestamp: "18:00", coopId: "coop-01", temperature: 26.2, humidity: 64, feedConsumed: 80, waterConsumed: 220, mortality: 0 },
  { id: "log-7", timestamp: "20:00", coopId: "coop-01", temperature: 25.5, humidity: 65, feedConsumed: 70, waterConsumed: 190, mortality: 0 },
];

export const HISTORICAL_PRODUCTION_LOGS: EggLog[] = [
  { id: "egg-1", timestamp: "Senin", coopId: "coop-02", gradeA: 1850, gradeB: 620, gradeC: 140, broken: 15, totalHarvested: 2625 },
  { id: "egg-2", timestamp: "Selasa", coopId: "coop-02", gradeA: 1920, gradeB: 580, gradeC: 130, broken: 12, totalHarvested: 2642 },
  { id: "egg-3", timestamp: "Rabu", coopId: "coop-02", gradeA: 1890, gradeB: 640, gradeC: 150, broken: 18, totalHarvested: 2698 },
  { id: "egg-4", timestamp: "Kamis", coopId: "coop-02", gradeA: 1950, gradeB: 600, gradeC: 120, broken: 8, totalHarvested: 2678 },
  { id: "egg-5", timestamp: "Jumat", coopId: "coop-02", gradeA: 1870, gradeB: 610, gradeC: 160, broken: 22, totalHarvested: 2662 },
  { id: "egg-6", timestamp: "Sabtu", coopId: "coop-02", gradeA: 2010, gradeB: 590, gradeC: 110, broken: 9, totalHarvested: 2719 },
  { id: "egg-7", timestamp: "Minggu", coopId: "coop-02", gradeA: 2050, gradeB: 570, gradeC: 100, broken: 5, totalHarvested: 2725 },
];

export const INITIAL_HEALTH_LOGS: HealthLog[] = [
  {
    id: "hl-1",
    timestamp: "2026-05-20T08:00:00Z",
    coopId: "coop-01",
    event: "Vaksinasi ND (Newcastle Disease)",
    vaccineType: "Medivac ND Nd-IB",
    notifiedBy: "drh. Wahyu S.",
    notes: "Aplikasi tetes mata berjalan lancar pada populasi broiler umur 14 hari. Kondisi umum sangat baik.",
  },
  {
    id: "hl-2",
    timestamp: "2026-05-24T09:30:00Z",
    coopId: "coop-02",
    event: "Desinfeksi Kandang Rutin",
    vaccineType: "Antisep Pro",
    notifiedBy: "Mandor Ahmad",
    notes: "Penyemprotan bagian sekam, sela-sela nipple drinker, dan blower kipas udara kandang layer.",
  },
  {
    id: "hl-3",
    timestamp: "2026-05-27T10:00:00Z",
    coopId: "coop-03",
    event: "Pemberian Suplemen Vitamin Stress",
    vaccineType: "Vita-Stress Booster",
    notifiedBy: "Rian (Operator)",
    notes: "Diberikan via air minum otomatis untuk menangani stress akibat suhu lingkungan siang hari naik ke 29.1°C.",
  },
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: "INV-2026-001",
    date: "2026-05-26T14:20:00Z",
    customerName: "Resto Ayam Penyet Bu Joko",
    customerPhone: "081234567890",
    address: "Jl. Margonda Raya No. 45, Beji, Depok",
    items: [
      { productName: "Daging Ayam Karkas Segar (Utuh)", quantity: 20, price: 36500, unit: "kg" },
      { productName: "Telur Ayam Negeri Fresh Harian", quantity: 10, price: 27000, unit: "kg" },
    ],
    totalAmount: 1000000,
    deliveryFee: 25000,
    grandTotal: 1025000,
    paymentMethod: "Transfer Bank BCA",
    status: "Dikirim",
    trackingNumber: "SPX-CH02849204",
    deliveryType: "Ekspedisi Instan Lalamove",
  },
  {
    id: "INV-2026-002",
    date: "2026-05-28T10:15:00Z",
    customerName: "Agen Jual Sembako Jaya",
    customerPhone: "089988776655",
    address: "Pasar Baru Blok C No. 12, Bekasi",
    items: [
      { productName: "Telur Ayam Negeri Fresh Harian", quantity: 50, price: 27000, unit: "kg" },
    ],
    totalAmount: 1350000,
    deliveryFee: 50000,
    grandTotal: 1400000,
    paymentMethod: "Cash On Delivery (COD)",
    status: "Diproses",
    deliveryType: "Kurir Peternakan (Mobil Pick Up)",
  },
];

// LocalStorage helpers with hydration fallback
export const loadData = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error loading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

export const saveData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn(`Error saving ${key} to localStorage:`, error);
  }
};
