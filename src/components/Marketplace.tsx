import React, { useState } from "react";
import { Product, CartItem, Invoice } from "../types";
import { 
  ShoppingBag, Search, ShoppingCart, Plus, Minus, Check, 
  Trash2, FileText, CheckCircle, Package, Truck, ArrowRight,
  PlusCircle, Edit3, Save, MessageSquarePlus, DollarSign
} from "lucide-react";
import { motion } from "motion/react";

interface MarketplaceProps {
  products: Product[];
  invoices: Invoice[];
  onAddProduct: (product: Omit<Product, "id" | "soldCount" | "rating">) => void;
  onUpdateProductStock: (productId: string, newStock: number) => void;
  onAddInvoice: (invoice: Invoice) => void;
}

const CATEGORIES = ["Semua", "Ayam Hidup", "Karkas Ayam", "Telur Ayam", "Pupuk & Olahan"];

export default function Marketplace({
  products,
  invoices,
  onAddProduct,
  onUpdateProductStock,
  onAddInvoice,
}: MarketplaceProps) {
  const [activeTab, setActiveTab] = useState<"buyer" | "seller" | "invoices">("buyer");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  
  // Shopping Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Invoice Checkout Form state
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState("Ekspedisi Instan Lalamove");
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank BCA");

  const [checkoutResult, setCheckoutResult] = useState<Invoice | null>(null);

  // Seller Dashboard form state
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState<Product["category"]>("Karkas Ayam");
  const [newProdPrice, setNewProdPrice] = useState("35000");
  const [newProdUnit, setNewProdUnit] = useState("kg");
  const [newProdStock, setNewProdStock] = useState("100");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdImage, setNewProdImage] = useState("");
  
  const [sellerSuccessMsg, setSellerSuccessMsg] = useState("");

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Semua" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Cart operations
  const addToCart = (product: Product) => {
    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) return; // Cap at stock
      setCart(cart.map((item) => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateCartQty = (productId: string, amount: number) => {
    setCart(cart.map((item) => {
      if (item.product.id === productId) {
        const next = item.quantity + amount;
        if (next > item.product.stock || next < 1) return item;
        return { ...item, quantity: next };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const totalAmount = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const deliveryFee = deliveryType.includes("Instan") ? 25000 : 15000;
    const grandTotal = totalAmount + deliveryFee;

    const newInvoice: Invoice = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      customerName,
      customerPhone,
      address,
      items: cart.map((item) => ({
        productName: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        unit: item.product.unit,
      })),
      totalAmount,
      deliveryFee,
      grandTotal,
      paymentMethod,
      status: "Diproses",
      deliveryType,
    };

    // Reduce product stock
    cart.forEach((item) => {
      onUpdateProductStock(item.product.id, Math.max(0, item.product.stock - item.quantity));
    });

    onAddInvoice(newInvoice);
    setCheckoutResult(newInvoice);
    setCart([]);
    setShowCheckout(false);

    // Reset checkout forms
    setCustomerName("");
    setCustomerPhone("");
    setAddress("");
  };

  // Farmer New Product Entry
  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName) return;

    const defaultImagesByCat = {
      "Ayam Hidup": "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&q=80&w=600",
      "Karkas Ayam": "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=600",
      "Telur Ayam": "https://images.unsplash.com/photo-1516448424440-9dbca97779c1?auto=format&fit=crop&q=80&w=600",
      "Pupuk & Olahan": "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=600",
    };

    onAddProduct({
      name: newProdName,
      category: newProdCategory,
      price: parseFloat(newProdPrice) || 20000,
      unit: newProdUnit,
      stock: parseInt(newProdStock) || 50,
      description: newProdDesc || "Produk hasil ternak alami premium, terawat dan bersih.",
      imageUrl: newProdImage || defaultImagesByCat[newProdCategory] || "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=600",
    });

    setNewProdName("");
    setNewProdDesc("");
    setSellerSuccessMsg("Selesai! Berhasil mengunggah komoditas hasil ternak!");
    setTimeout(() => setSellerSuccessMsg(""), 3500);
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Navigation Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-emerald-950 font-display flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-700" />
            Pemasaran Hasil Ternak & Pakan Management Ayam Pro
          </h2>
          <p className="text-sm text-gray-500">
            Jual karkas sehat, ayam broiler grade harian, pupuk kompos segar, atau beli pakan.
          </p>
        </div>
        <div className="flex bg-gray-100/80 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => { setActiveTab("buyer"); setCheckoutResult(null); }}
            className={`flex-1 sm:flex-none text-xs font-bold px-4 py-2 rounded-lg transition ${
              activeTab === "buyer" ? "bg-emerald-800 text-white shadow-sm" : "text-gray-600 hover:text-emerald-950"
            }`}
          >
            Beli Hasil Ternak
          </button>
          <button
            onClick={() => { setActiveTab("seller"); setCheckoutResult(null); }}
            className={`flex-1 sm:flex-none text-xs font-bold px-4 py-2 rounded-lg transition ${
              activeTab === "seller" ? "bg-emerald-800 text-white shadow-sm" : "text-gray-600 hover:text-emerald-950"
            }`}
          >
            Unggah Jualan Saya (Peternak)
          </button>
          <button
            onClick={() => { setActiveTab("invoices"); setCheckoutResult(null); }}
            className={`flex-1 sm:flex-none text-xs font-bold px-4 py-2 rounded-lg transition ${
              activeTab === "invoices" ? "bg-emerald-800 text-white shadow-sm" : "text-gray-600 hover:text-emerald-950"
            }`}
          >
            Invoices ({invoices.length})
          </button>
        </div>
      </div>

      {/* -------------------- BUYER VIEW -------------------- */}
      {activeTab === "buyer" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Products List Panel */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  placeholder="Cari daging karkas karkas, telur, kotoran hewan, dsb..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm bg-white border border-gray-150 rounded-xl pl-9 pr-4 py-2.5 focus:outline-emerald-850"
                />
              </div>

              {/* Responsive Category Pills */}
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar whitespace-nowrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition border ${
                      selectedCategory === cat
                        ? "bg-emerald-800 text-white border-emerald-900"
                        : "bg-white text-gray-600 border-gray-150 hover:border-gray-350"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid list */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-gray-100 text-gray-400">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm">Produk dagang tidak ditemukan atau stok kosong.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    {/* Item Image */}
                    <div className="relative h-44 bg-gray-100">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 text-[10px] font-bold uppercase bg-white/90 text-emerald-900 px-2 py-0.5 rounded shadow">
                        {prod.category}
                      </span>
                    </div>

                    {/* Meta info */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <h4 className="font-bold text-gray-900 font-display line-clamp-1">
                          {prod.name}
                        </h4>
                        <p className="text-[11px] text-gray-450 leading-relaxed font-sans line-clamp-2">
                          {prod.description}
                        </p>
                      </div>

                      <div className="space-y-2">
                        {/* Price Row */}
                        <div className="flex justify-between items-baseline">
                          <span className="text-[11px] text-gray-400">Harga Jual</span>
                          <span className="text-base font-bold text-emerald-950 font-mono">
                            Rp {prod.price.toLocaleString("id-ID")}
                            <span className="text-xs font-normal text-gray-500">/{prod.unit}</span>
                          </span>
                        </div>

                        {/* Stock progress */}
                        <div className="flex justify-between items-center text-[10px]">
                          <span className={`${prod.stock > 0 ? 'text-gray-500' : 'text-rose-500 font-bold'}`}>
                            {prod.stock > 0 ? `Sisa Stok: ${prod.stock} ${prod.unit}` : "Habis Terjual"}
                          </span>
                          <span className="text-gray-400">Terjual {prod.soldCount} kali</span>
                        </div>
                      </div>
                    </div>

                    {/* Add to Cart button */}
                    <div className="px-4 pb-4">
                      <button
                        onClick={() => addToCart(prod)}
                        disabled={prod.stock <= 0}
                        className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                          prod.stock > 0
                            ? "bg-amber-400 hover:bg-amber-500 text-emerald-950"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Tambah Keranjang
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Cart & Checkout Panel */}
          <div className="lg:col-span-1 space-y-6">
            
            <div className="bg-white rounded-2xl border border-gray-150 shadow-sm p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <h3 className="font-bold text-emerald-950 font-display flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-amber-500" />
                  Alur Keranjang
                </h3>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)} Item
                </span>
              </div>

              {checkoutResult && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-950 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    Checkout Berhasil!
                  </div>
                  <p>Stok terpotong otomatis. Invoice ID: <b>{checkoutResult.id}</b></p>
                  <button 
                    onClick={() => { setActiveTab("invoices"); }}
                    className="w-full text-center font-bold text-emerald-900 border border-emerald-250 py-1.5 rounded-lg hover:bg-white mt-1"
                  >
                    Lihat Kuitansi Invoice
                  </button>
                </div>
              )}

              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-400 space-y-2">
                  <ShoppingCart className="w-8 h-8 text-gray-200 mx-auto" />
                  <p className="text-xs">Keranjang Anda kosong.</p>
                </div>
              ) : (
                <>
                  {/* Cart Listing */}
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div key={item.product.id} className="flex justify-between items-center text-xs border-b border-gray-50 pb-2.5">
                        <div className="flex-1 min-w-0 pr-2">
                          <span className="font-semibold text-gray-900 block truncate">{item.product.name}</span>
                          <span className="text-gray-450 font-mono">Rp {item.product.price.toLocaleString("id")}/{item.product.unit}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => updateCartQty(item.product.id, -1)}
                            className="p-1 text-gray-500 hover:text-emerald-800 bg-gray-50 rounded"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.product.id, 1)}
                            className="p-1 text-gray-500 hover:text-emerald-800 bg-gray-50 rounded"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-1.5 text-gray-450 hover:text-rose-600 rounded"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pricing Overview */}
                  <div className="space-y-2 text-xs border-t border-gray-100 pt-3">
                    <div className="flex justify-between text-gray-500">
                      <span>Harga Sub-Total:</span>
                      <span className="font-mono">
                        Rp {cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Estimasi Pengiriman:</span>
                      <span className="text-gray-400">Dihitung di Checkout</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowCheckout(true)}
                    className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-950 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
                  >
                    <span>Lanjutkan Pembayaran</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

          </div>

          {/* Checkout Sheet overlay */}
          {showCheckout && (
            <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 select-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-200 shadow-2xl space-y-5"
              >
                <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                  <h3 className="font-bold text-gray-950 font-display flex items-center gap-2">
                    <Truck className="w-5 h-5 text-emerald-850" />
                    Informasi Pengiriman Barang
                  </h3>
                  <button 
                    onClick={() => setShowCheckout(false)}
                    className="text-gray-400 hover:text-gray-600 font-bold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCheckout} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-650 mb-1">Nama Lengkap Pembeli</label>
                    <input
                      type="text"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-emerald-800"
                      placeholder="e.g., Warung Soto H. Mahmud"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-650 mb-1">Nomor Handphone (Aktif)</label>
                    <input
                      type="tel"
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-emerald-800"
                      placeholder="e.g., 0812XXXXXXXX"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-650 mb-1">Alamat Pengiriman Lengkap</label>
                    <textarea
                      rows={3}
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-lg focus:outline-emerald-800"
                      placeholder="Tuliskan nama jalan, RT/RW, kelurahan, kecamatan dan patokan kurir..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-650 mb-1">Metode Ekspedisi</label>
                      <select
                        value={deliveryType}
                        onChange={(e) => setDeliveryType(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-emerald-800"
                      >
                        <option value="Ekspedisi Instan Lalamove">Lalamove Instan</option>
                        <option value="Kurir Peternakan (Mobil Pick Up)">Mobil Pick Up (1 Hari)</option>
                        <option value="Ambil Sendiri di Peternakan">Ambil Sendiri ke Kandang</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-650 mb-1">Cara Pembayaran</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-emerald-800"
                      >
                        <option value="Transfer Bank BCA">Transfer Bank BCA</option>
                        <option value="Transfer Bank Mandiri">Transfer Bank Mandiri</option>
                        <option value="Cash On Delivery (COD)">Bayar COD (Tunai)</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-150 text-right space-y-1 font-mono">
                    <span className="text-[10px] text-gray-550 block font-normal">Sub-Total: Rp {cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0).toLocaleString("id-ID")}</span>
                    <span className="text-[10px] text-gray-550 block font-normal">Biaya Kirim: Rp {deliveryType.includes("Instan") ? "25.000" : "15.000"}</span>
                    <span className="text-xs font-bold text-emerald-950 block">Tagihan Grand Total: Rp {(cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0) + (deliveryType.includes("Instan") ? 25000 : 15000)).toLocaleString("id-ID")}</span>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setShowCheckout(false)}
                      className="px-4 py-2 border border-gray-200 rounded-lg font-medium text-gray-500 hover:text-gray-700"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-800 text-white rounded-lg font-bold hover:bg-emerald-950 transition"
                    >
                      Konfirmasi Order & Cetak Invoice
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}

        </div>
      )}

      {/* -------------------- SELLER VIEW -------------------- */}
      {activeTab === "seller" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* New product creation listing */}
          <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm md:col-span-1 space-y-4">
            <div>
              <h3 className="font-bold text-gray-900 font-display flex items-center gap-1">
                <PlusCircle className="w-5 h-5 text-emerald-850" />
                Unggah Komoditas Jualan
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Tambah komoditas peternakan yang siap sedia dijual.</p>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-650 mb-1">Nama Hasil Ternak / Komoditas</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Ayam Broiler Hidup Grade B"
                  className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-emerald-800"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-650 mb-1">Kategori</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as any)}
                    className="w-full p-2 border border-gray-200 bg-gray-50 rounded-lg focus:outline-emerald-800"
                  >
                    <option value="Ayam Hidup">Ayam Hidup</option>
                    <option value="Karkas Ayam">Karkas Ayam</option>
                    <option value="Telur Ayam">Telur Ayam</option>
                    <option value="Pupuk & Olahan">Pupuk/Olahan (Kohe)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-650 mb-1">Satuan</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., kg, ekor, butir"
                    className="w-full p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                    value={newProdUnit}
                    onChange={(e) => setNewProdUnit(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-650 mb-1">Harga Jual Satuan (IDR)</label>
                  <input
                    type="number"
                    required
                    className="w-full p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-650 mb-1">Batasan Stok</label>
                  <input
                    type="number"
                    required
                    className="w-full p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-650 mb-1">Deskripsi Tambahan</label>
                <textarea
                  placeholder="Tuliskan spesifikasi pakan organik, umur potong, kelayakan hygiene..."
                  rows={3}
                  className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-emerald-800"
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-650 mb-1">URL Gambar Khusus (Opsional)</label>
                <input
                  type="url"
                  placeholder="e.g., https://unsplash.com/..."
                  className="w-full p-2 border border-gray-200 rounded-lg focus:outline-emerald-800"
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-850 hover:bg-emerald-950 text-white rounded-lg font-bold transition"
              >
                Unggah Jualan Dagang
              </button>
            </form>

            {sellerSuccessMsg && (
              <div className="bg-emerald-50 text-emerald-800 border-emerald-200 border p-3 rounded-lg font-medium text-xs">
                {sellerSuccessMsg}
              </div>
            )}
          </div>

          {/* Active catalog edit tracker */}
          <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm md:col-span-2 space-y-4">
            <h3 className="font-bold text-gray-900 font-display">Stok Real-time Peternak</h3>
            <p className="text-xs text-gray-400">Sesuaikan sisa stok hasil ternak Anda bila telah terjadi pemotongan karkas harian di peternakan.</p>

            <table className="w-full text-xs text-left text-gray-550 border-collapse">
              <thead>
                <tr className="bg-gray-50 text-emerald-950 font-bold border-b border-gray-100">
                  <th className="p-3">Nama Produk</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3 text-right">Harga Satuan</th>
                  <th className="p-3 text-right">Sisa Stok</th>
                  <th className="p-3 text-right">Status Penjualan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-semibold text-gray-950">{p.name}</td>
                    <td className="p-3">
                      <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] uppercase font-bold text-emerald-950">{p.category}</span>
                    </td>
                    <td className="p-3 text-right font-mono font-medium">Rp {p.price.toLocaleString("id")}</td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        defaultValue={p.stock}
                        className="w-16 p-1 border text-right rounded font-mono focus:outline-emerald-800"
                        onBlur={(e) => onUpdateProductStock(p.id, parseInt(e.target.value) || 0)}
                      />
                      <span className="text-[10px] text-gray-400 font-mono ml-1">{p.unit}</span>
                    </td>
                    <td className="p-3 text-right text-gray-450 font-mono">
                      Terjual {p.soldCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* -------------------- INVOICES VIEW -------------------- */}
      {activeTab === "invoices" && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 font-display">Daftar Nota Penjualan (Invoices)</h3>
            <p className="text-xs text-gray-400">Nota pembelian resmi hasil potong sirkulasi tengah untuk pemotong karkas dan grosir.</p>

            {invoices.length === 0 ? (
              <p className="text-sm text-gray-500 py-6 text-center">Belum ada invoice transaksi yang diterbitkan.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-5 bg-stone-50 border border-stone-200 rounded-2xl space-y-4 relative overflow-hidden"
                  >
                    {/* Invoice Status stamp */}
                    <div className="absolute -right-8 -top-2 bg-amber-500 text-emerald-950 py-1.5 px-10 rotate-12 text-[10px] font-extrabold uppercase tracking-wider">
                      {inv.status}
                    </div>

                    <div className="border-b border-dashed border-stone-350 pb-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-stone-800 font-mono text-sm">{inv.id}</span>
                        <span className="text-stone-500 font-mono">{new Date(inv.date).toLocaleDateString("id-ID")}</span>
                      </div>
                      <h4 className="font-extrabold text-sm text-stone-900 mt-2 font-display">{inv.customerName}</h4>
                      <p className="text-[11px] text-stone-600 mt-1 font-sans">{inv.address}</p>
                    </div>

                    {/* Breakdown lists */}
                    <div className="space-y-2 text-xs">
                      {inv.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between font-sans">
                          <span className="text-stone-600">{it.productName} (x{it.quantity} {it.unit})</span>
                          <span className="font-mono text-stone-800">Rp {(it.price * it.quantity).toLocaleString("id")}</span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-dashed border-stone-300 space-y-1">
                        <div className="flex justify-between text-[11px] text-stone-500">
                          <span>Ongkos Kirim ({inv.deliveryType})</span>
                          <span className="font-mono">Rp {inv.deliveryFee.toLocaleString("id")}</span>
                        </div>
                        <div className="flex justify-between text-stone-900 font-bold">
                          <span>Grand Total Pembayaran</span>
                          <span className="font-mono text-sm text-emerald-900 font-extrabold">Rp {inv.grandTotal.toLocaleString("id-ID")}</span>
                        </div>
                      </div>
                    </div>

                    {/* Payment Stamps */}
                    <div className="flex justify-between items-center text-[10px] text-stone-650 pt-2 border-t border-stone-200">
                      <span>Metode: <b>{inv.paymentMethod}</b></span>
                      {inv.trackingNumber && (
                        <span className="bg-emerald-100 text-emerald-950 font-mono px-2 py-0.5 rounded border border-emerald-250">
                          Resi: {inv.trackingNumber}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
