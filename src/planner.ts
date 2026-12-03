/**
 * Seluruh data dan logika perencana makan.
 * File ini bebas React/DOM supaya logika bisa dibaca dan diuji terpisah dari UI.
 * Harga & kalori adalah angka PERKIRAAN — ganti dengan data asli bila ada.
 */

/* =========================================================
   TIPE DASAR
   ========================================================= */

export type MealSlotKey = "sarapan" | "siang" | "malam";

export type Store = { label: string; mult: number; fresh: boolean };

export type Ingredient = {
  label: string;
  unit: string;
  price: number;
  kcal: number;
  fresh: boolean;
  allergens: string[];
  /** Kunci toko yang menjual bahan ini; kosong = semua toko (boleh difilter `fresh`). */
  only?: string[];
};

export type Recipe = {
  name: string;
  tools: string[];
  meals: MealSlotKey[];
  ing: Record<string, number>;
};

export type PlannedMeal = Recipe & { kcal: number; cost: number };

export type DayPlan = {
  meals: Record<MealSlotKey, PlannedMeal | null>;
  kcal: number;
  cost: number;
};

export type ShoppingItem = { k: string; q: number; cost: number };

/** Input mentah dari form (teks masih berupa string koma). */
export type Answers = {
  stores: string[];
  tools: string[];
  pantry: string[];
  allergies: string[];
  likes: string;
  dislikes: string;
  kcalMin: number;
  kcalMax: number;
  people: number;
  days: number;
  budget: number;
};

/** Input siap olah untuk algoritma. */
export type PlanInput = {
  stores: string[];
  tools: string[];
  pantry: string[];
  allergies: string[];
  likes: string[];
  dislikes: string[];
  kcalMin: number;
  kcalMax: number;
  people: number;
  days: number;
  budget: number;
};

export type PlanResult =
  | { ok: true; days: DayPlan[]; shop: Record<string, ShoppingItem[]>; total: number; warnings: string[] }
  | { ok: false; error: string };

export type StepKey = "stores" | "tools" | "pantry" | "target" | "allergies" | "preferences";

/* =========================================================
   DATA
   ========================================================= */

/** Multiplier harga per tempat & apakah menjual bahan segar. */
export const STORES: Record<string, Store> = {
  pasar: { label: "Pasar tradisional", mult: 0.9, fresh: true },
  warung: { label: "Warung sayur/sembako", mult: 1.0, fresh: true },
  minimarket: { label: "Minimarket lokal", mult: 1.1, fresh: false },
  indomaret: { label: "Indomaret", mult: 1.08, fresh: true },
  alfamart: { label: "Alfamart", mult: 1.08, fresh: true },
  supermarket: { label: "Supermarket", mult: 1.2, fresh: true },
};

export const TOOLS: Record<string, string> = {
  kompor: "Kompor",
  wajan: "Wajan / penggorengan",
  panci: "Panci",
  ricecooker: "Rice cooker",
  oven: "Oven",
  grill: "Bakaran / grill (BBQ)",
  juicer: "Juicer / blender",
};

export const ALLERGENS: Record<string, string> = {
  telur: "Telur",
  susu: "Susu",
  kacang: "Kacang",
  gluten: "Gluten / terigu",
  kedelai: "Kedelai (tahu/tempe)",
};

/** Toko yang menjual buah — tidak di warung sembako & minimarket lokal. */
const BUAH_STORES = ["pasar", "indomaret", "alfamart", "supermarket"];

export const ING: Record<string, Ingredient> = {
  beras: { label: "Beras", unit: "g", price: 14, kcal: 3.6, fresh: false, allergens: [] },
  telur: { label: "Telur", unit: "butir", price: 2500, kcal: 72, fresh: true, allergens: ["telur"] },
  tempe: { label: "Tempe", unit: "g", price: 12, kcal: 1.9, fresh: true, allergens: ["kedelai"] },
  tahu: { label: "Tahu", unit: "g", price: 8, kcal: 0.8, fresh: true, allergens: ["kedelai"] },
  ayam: { label: "Ayam", unit: "g", price: 40, kcal: 2.0, fresh: true, allergens: [] },
  lele: { label: "Ikan lele", unit: "g", price: 25, kcal: 1.0, fresh: true, allergens: [] },
  mie: { label: "Mie instan", unit: "bungkus", price: 3500, kcal: 380, fresh: false, allergens: ["gluten"] },
  roti: { label: "Roti tawar", unit: "lembar", price: 1500, kcal: 75, fresh: false, allergens: ["gluten"] },
  susu: { label: "Susu UHT", unit: "ml", price: 18, kcal: 0.65, fresh: false, allergens: ["susu"] },
  skm: { label: "Susu kental manis", unit: "g", price: 25, kcal: 3.2, fresh: false, allergens: ["susu"] },
  kentang: { label: "Kentang", unit: "g", price: 25, kcal: 0.77, fresh: true, allergens: [] },
  wortel: { label: "Wortel", unit: "g", price: 15, kcal: 0.41, fresh: true, allergens: [] },
  kol: { label: "Kol", unit: "g", price: 10, kcal: 0.25, fresh: true, allergens: [] },
  bayam: { label: "Bayam", unit: "g", price: 30, kcal: 0.23, fresh: true, allergens: [] },
  kangkung: { label: "Kangkung", unit: "g", price: 12, kcal: 0.19, fresh: true, allergens: [] },
  tomat: { label: "Tomat", unit: "g", price: 15, kcal: 0.18, fresh: true, allergens: [] },
  bamer: { label: "Bawang merah", unit: "g", price: 40, kcal: 0.4, fresh: true, allergens: [] },
  bputih: { label: "Bawang putih", unit: "g", price: 35, kcal: 1.5, fresh: true, allergens: [] },
  cabai: { label: "Cabai", unit: "g", price: 50, kcal: 0.4, fresh: true, allergens: [] },
  minyak: { label: "Minyak goreng", unit: "ml", price: 18, kcal: 9, fresh: false, allergens: [] },
  kecap: { label: "Kecap manis", unit: "ml", price: 12, kcal: 2.0, fresh: false, allergens: [] },
  garam: { label: "Garam", unit: "g", price: 2, kcal: 0, fresh: false, allergens: [] },
  gula: { label: "Gula pasir", unit: "g", price: 17, kcal: 3.9, fresh: false, allergens: [] },
  pisang: { label: "Pisang", unit: "g", price: 8, kcal: 0.9, fresh: true, allergens: [], only: BUAH_STORES },
  kacang: { label: "Kacang tanah", unit: "g", price: 60, kcal: 5.6, fresh: false, allergens: ["kacang"] },
  // —— Tambahan: protein ——
  kembung: { label: "Ikan kembung", unit: "g", price: 35, kcal: 1.3, fresh: true, allergens: [] },
  sapi: { label: "Daging sapi", unit: "g", price: 120, kcal: 2.5, fresh: true, allergens: [] },
  sosis: { label: "Sosis sapi", unit: "batang", price: 2000, kcal: 90, fresh: false, allergens: [] },
  teri: { label: "Teri", unit: "g", price: 70, kcal: 3.0, fresh: false, allergens: [] },
  kacanghijau: { label: "Kacang hijau", unit: "g", price: 18, kcal: 3.4, fresh: false, allergens: [] },
  // —— Tambahan: karbo & bahan kering ——
  santan: { label: "Santan instan", unit: "ml", price: 28, kcal: 1.8, fresh: false, allergens: [] },
  terigu: { label: "Tepung terigu", unit: "g", price: 10, kcal: 3.6, fresh: false, allergens: ["gluten"] },
  jagung: { label: "Jagung manis", unit: "g", price: 10, kcal: 0.9, fresh: true, allergens: [] },
  // —— Tambahan: sayur ——
  buncis: { label: "Buncis", unit: "g", price: 18, kcal: 0.3, fresh: true, allergens: [] },
  sawi: { label: "Sawi hijau", unit: "g", price: 12, kcal: 0.13, fresh: true, allergens: [] },
  tauge: { label: "Tauge", unit: "g", price: 10, kcal: 0.3, fresh: true, allergens: [] },
  labu: { label: "Labu siam", unit: "g", price: 12, kcal: 0.19, fresh: true, allergens: [] },
  // —— Tambahan: bumbu ——
  jahe: { label: "Jahe", unit: "g", price: 25, kcal: 0.8, fresh: true, allergens: [] },
  sereh: { label: "Serai", unit: "batang", price: 500, kcal: 5, fresh: true, allergens: [] },
  kunyit: { label: "Kunyit", unit: "g", price: 20, kcal: 1.0, fresh: true, allergens: [] },
  daunsalam: { label: "Daun salam", unit: "lembar", price: 150, kcal: 1, fresh: true, allergens: [] },
  lada: { label: "Lada bubuk", unit: "g", price: 80, kcal: 3, fresh: false, allergens: [] },

  /* ---- Buah & yoghurt: buah tidak dijual di warung/minimarket lokal; yoghurt hanya di indomaret/alfamart/supermarket ---- */
  jeruk: { label: "Jeruk", unit: "g", price: 14, kcal: 0.45, fresh: true, allergens: [], only: BUAH_STORES },
  apel: { label: "Apel", unit: "g", price: 30, kcal: 0.52, fresh: true, allergens: [], only: BUAH_STORES },
  semangka: { label: "Semangka", unit: "g", price: 8, kcal: 0.3, fresh: true, allergens: [], only: BUAH_STORES },
  melon: { label: "Melon", unit: "g", price: 12, kcal: 0.34, fresh: true, allergens: [], only: BUAH_STORES },
  pepaya: { label: "Pepaya", unit: "g", price: 10, kcal: 0.43, fresh: true, allergens: [], only: BUAH_STORES },
  nanas: { label: "Nanas", unit: "g", price: 7, kcal: 0.5, fresh: true, allergens: [], only: BUAH_STORES },
  jambu: { label: "Jambu biji", unit: "g", price: 20, kcal: 0.68, fresh: true, allergens: [], only: BUAH_STORES },
  alpukat: { label: "Alpukat", unit: "g", price: 30, kcal: 1.6, fresh: true, allergens: [], only: BUAH_STORES },
  anggur: { label: "Anggur", unit: "g", price: 40, kcal: 0.69, fresh: true, allergens: [], only: BUAH_STORES },
  yoghurt: { label: "Yoghurt", unit: "cup", price: 7000, kcal: 120, fresh: false, allergens: ["susu"], only: ["indomaret", "alfamart", "supermarket"] },
};

/** Resep per 1 porsi (1 orang). Jumlah dalam satuan ING. */
export const RECIPES: Recipe[] = [
  { name: "Nasi goreng telur", tools: ["kompor", "wajan"], meals: ["sarapan", "malam"],
    ing: { beras: 100, telur: 1, bamer: 10, bputih: 5, kecap: 10, minyak: 10, garam: 1 } },
  { name: "Telur dadar sayur wortel", tools: ["kompor", "wajan"], meals: ["sarapan", "siang", "malam"],
    ing: { beras: 100, telur: 2, wortel: 30, bamer: 5, minyak: 8, garam: 1 } },
  { name: "Tumis kangkung tempe", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, kangkung: 100, tempe: 80, bputih: 5, bamer: 5, cabai: 10, minyak: 8, garam: 1 } },
  { name: "Sup ayam kentang", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 100, kentang: 100, wortel: 30, bputih: 5, bamer: 5, minyak: 5, garam: 2 } },
  { name: "Ayam kecap", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 120, kecap: 15, bputih: 8, bamer: 8, minyak: 10, gula: 5 } },
  { name: "Orek tempe tahu", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, tahu: 80, tempe: 80, cabai: 5, bamer: 8, bputih: 4, kecap: 10, minyak: 10, gula: 3 } },
  { name: "Lele goreng sambal tomat", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, lele: 150, cabai: 15, bamer: 10, minyak: 30, garam: 2, tomat: 30 } },
  { name: "Mie telur tomat", tools: ["kompor", "panci"], meals: ["sarapan", "siang", "malam"],
    ing: { mie: 1, telur: 1, tomat: 30, bputih: 5, bamer: 5, minyak: 5 } },
  { name: "Roti telur", tools: ["kompor", "wajan"], meals: ["sarapan", "siang"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5 } },
  { name: "Bubur susu pisang", tools: ["kompor", "panci"], meals: ["sarapan"],
    ing: { beras: 40, susu: 150, pisang: 100, gula: 10 } },
  { name: "Bayam tumis tahu", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, bayam: 100, tahu: 100, bputih: 5, bamer: 5, minyak: 8, garam: 1 } },
  { name: "Kentang balado telur", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, kentang: 150, telur: 2, cabai: 10, bamer: 8, minyak: 15, kecap: 10 } },
  { name: "Sup sayur kol tahu", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, kol: 100, wortel: 40, tahu: 60, bputih: 5, bamer: 5, garam: 2 } },
  { name: "Telur rebus pisang", tools: ["kompor", "panci"], meals: ["sarapan"],
    ing: { telur: 2, pisang: 100, garam: 1 } },
  { name: "Sayur bening bayam tahu", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, bayam: 80, tahu: 60, bputih: 4, bamer: 4, garam: 2 } },
  { name: "Tempe kacang bumbu", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, tempe: 80, kacang: 20, kecap: 10, gula: 5, cabai: 5, bputih: 4, minyak: 10 } },
  { name: "Roti selai SKM (tanpa masak)", tools: [], meals: ["sarapan"],
    ing: { roti: 2, skm: 20 } },

  /* ---- Tambahan: siang & malam (semua wajib beras, sesuai selera Indonesia) ---- */
  { name: "Ayam bumbu kunyit", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 120, kunyit: 5, bamer: 10, bputih: 5, daunsalam: 2, minyak: 12, garam: 2 } },
  { name: "Ikan kembung goreng sambal", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, kembung: 150, cabai: 15, bamer: 10, tomat: 30, minyak: 25, garam: 2 } },
  { name: "Sup ikan kembung wortel", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, kembung: 120, wortel: 40, bamer: 8, bputih: 5, jahe: 3, minyak: 5, garam: 2 } },
  { name: "Daging sapi kecap", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, sapi: 100, kecap: 15, bamer: 10, bputih: 5, minyak: 10, gula: 5 } },
  { name: "Capcay telur", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, telur: 1, wortel: 40, buncis: 50, sawi: 60, bamer: 8, bputih: 5, minyak: 8, garam: 2 } },
  { name: "Tumis buncis tempe", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, buncis: 80, tempe: 80, cabai: 8, bamer: 8, bputih: 4, minyak: 8, garam: 1 } },
  { name: "Sayur lodeh labu", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, labu: 120, santan: 60, bamer: 8, bputih: 5, daunsalam: 2, garam: 2 } },
  { name: "Telur balado", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, telur: 2, cabai: 15, bamer: 10, tomat: 30, minyak: 12, gula: 3 } },
  { name: "Tahu tempe bacem", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, tahu: 70, tempe: 70, kecap: 20, gula: 8, bamer: 8, bputih: 4, minyak: 8 } },
  { name: "Sosis goreng sayur", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, sosis: 2, wortel: 40, buncis: 50, bamer: 5, minyak: 8, garam: 1 } },
  { name: "Tumis tauge tahu", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { beras: 100, tauge: 100, tahu: 80, bamer: 8, bputih: 5, cabai: 5, minyak: 8, garam: 1 } },
  { name: "Ayam santan (opor)", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 120, santan: 80, bamer: 8, bputih: 5, kunyit: 4, daunsalam: 2, garam: 2 } },
  { name: "Sayur asem jagung", tools: ["kompor", "panci"], meals: ["siang", "malam"],
    ing: { beras: 100, jagung: 100, wortel: 40, kacanghijau: 30, bamer: 8, gula: 5, garam: 2, minyak: 5 } },
  { name: "Nasi goreng kampung", tools: ["kompor", "wajan"], meals: ["sarapan", "malam"],
    ing: { beras: 100, telur: 1, teri: 15, sawi: 30, kecap: 10, bamer: 8, minyak: 10, garam: 1 } },

  /* ---- Tambahan: sarapan ---- */
  { name: "Bubur ayam", tools: ["kompor", "panci"], meals: ["sarapan"],
    ing: { beras: 80, ayam: 60, bamer: 8, bputih: 4, jahe: 3, garam: 1 } },
  { name: "Nasi uduk", tools: ["kompor", "panci"], meals: ["sarapan"],
    ing: { beras: 100, santan: 60, bamer: 8, bputih: 4, daunsalam: 2, minyak: 5, garam: 1 } },
  { name: "Pancake pisang", tools: ["kompor", "wajan"], meals: ["sarapan"],
    ing: { terigu: 60, telur: 1, susu: 60, pisang: 60, gula: 10, minyak: 5 } },
  { name: "Telur orak-arik sayur", tools: ["kompor", "wajan"], meals: ["sarapan", "siang", "malam"],
    ing: { roti: 2, telur: 2, wortel: 30, buncis: 30, bamer: 5, minyak: 8, garam: 1 } },
  { name: "Bubur kacang hijau", tools: ["kompor", "panci"], meals: ["sarapan"],
    ing: { kacanghijau: 60, gula: 15, santan: 40 } },
  { name: "Mie goreng telur", tools: ["kompor", "wajan"], meals: ["sarapan", "siang", "malam"],
    ing: { mie: 1, telur: 1, sawi: 30, bamer: 5, bputih: 3, kecap: 8, minyak: 8 } },
  { name: "Sosis telur goreng", tools: ["kompor", "wajan"], meals: ["sarapan", "siang", "malam"],
    ing: { sosis: 2, telur: 1, minyak: 8, garam: 1 } },

  /* ---- Tanpa nasi: pengisi siang/malam saat rumah tanpa rice cooker ---- */
  { name: "Mie nyemek telur", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { mie: 1, telur: 2, kecap: 10, cabai: 5, bamer: 8, bputih: 4, minyak: 8, tomat: 30 } },
  { name: "Tumis kentang telur", tools: ["kompor", "wajan"], meals: ["siang", "malam"],
    ing: { kentang: 200, telur: 2, bamer: 8, cabai: 8, minyak: 12, garam: 1 } },

  /* ---- Oven: butuh alat oven (siang/malam tetap wajib nasi) ---- */
  { name: "Ayam panggang kecap", tools: ["oven"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 120, kecap: 15, bamer: 8, bputih: 5, gula: 5, minyak: 5 } },
  { name: "Tahu panggang kecap", tools: ["oven"], meals: ["siang", "malam"],
    ing: { beras: 100, tahu: 120, kecap: 15, bamer: 8, bputih: 4, gula: 3, minyak: 5 } },
  { name: "Kentang panggang telur", tools: ["oven"], meals: ["siang", "malam"],
    ing: { beras: 100, kentang: 150, telur: 1, wortel: 30, minyak: 8, garam: 2, lada: 1 } },
  { name: "Roti panggang susu", tools: ["oven"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, susu: 50, pisang: 60, gula: 5, minyak: 3 } },

  /* ---- Bakaran/BBQ: ikan bakar, ayam bakar, sate, BBQ ---- */
  { name: "Ikan kembung bakar", tools: ["grill"], meals: ["siang", "malam"],
    ing: { beras: 100, kembung: 150, cabai: 15, bamer: 10, tomat: 30, minyak: 5, garam: 2 } },
  { name: "Ayam bakar kecap", tools: ["grill"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 120, kecap: 15, bamer: 8, bputih: 5, gula: 5, minyak: 5 } },
  { name: "Sate ayam bumbu kacang", tools: ["grill"], meals: ["siang", "malam"],
    ing: { beras: 100, ayam: 100, kacang: 25, kecap: 12, bamer: 8, cabai: 5, gula: 3, minyak: 5 } },
  { name: "BBQ daging sapi", tools: ["grill"], meals: ["siang", "malam"],
    ing: { beras: 100, sapi: 100, kecap: 15, bamer: 8, bputih: 5, gula: 5, minyak: 5, lada: 1 } },

  /* ---- Juicer: jus buah & smoothie sebagai pelengkap sarapan (butuh juicer) ---- */
  { name: "Jus jeruk + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, jeruk: 250 } },
  { name: "Jus apel + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, apel: 250 } },
  { name: "Jus pepaya + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, pepaya: 250 } },
  { name: "Jus semangka + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, semangka: 350 } },
  { name: "Jus melon + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, melon: 300 } },
  { name: "Jus nanas + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, nanas: 250 } },
  { name: "Jus jambu + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, jambu: 250 } },
  { name: "Jus anggur + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, anggur: 200 } },
  { name: "Jus alpukat + roti telur", tools: ["kompor", "wajan", "juicer"], meals: ["sarapan"],
    ing: { roti: 2, telur: 1, minyak: 5, gula: 5, alpukat: 150 } },
  { name: "Smoothie pisang yoghurt + roti", tools: ["juicer"], meals: ["sarapan"],
    ing: { roti: 2, pisang: 120, yoghurt: 1, susu: 100 } },
  { name: "Smoothie anggur yoghurt + roti", tools: ["juicer"], meals: ["sarapan"],
    ing: { roti: 2, anggur: 150, yoghurt: 1, susu: 100 } },
  { name: "Smoothie alpukat yoghurt + roti", tools: ["juicer"], meals: ["sarapan"],
    ing: { roti: 2, alpukat: 120, yoghurt: 1, susu: 100 } },
];

export const SLOTS: { key: MealSlotKey; label: string; share: number }[] = [
  { key: "sarapan", label: "Sarapan", share: 0.25 },
  { key: "siang", label: "Siang", share: 0.35 },
  { key: "malam", label: "Malam", share: 0.4 },
];

/** Perkiraan biaya makan beli jadi per porsi (untuk hitung penghematan). */
export const BASE_MEAL_BELI = 20000;

export const DEFAULT_ANSWERS: Answers = {
  stores: ["pasar", "warung", "indomaret"],
  tools: ["kompor", "wajan", "panci", "ricecooker"],
  pantry: ["beras", "telur", "minyak", "garam", "bamer", "bputih", "kecap", "gula"],
  allergies: [],
  likes: "",
  dislikes: "",
  kcalMin: 1800,
  kcalMax: 2200,
  people: 2,
  days: 7,
  budget: 500000,
};

/* =========================================================
   HELPER
   ========================================================= */

export const parseTerms = (s: string): string[] =>
  s.split(",").map(x => x.trim().toLowerCase()).filter(Boolean);

export const toPlanInput = (a: Answers): PlanInput => ({
  ...a,
  likes: parseTerms(a.likes),
  dislikes: parseTerms(a.dislikes),
});

function bestStore(k: string, stores: string[]): { store: string; mult: number } | null {
  const ing = ING[k];
  if (!ing) return null;
  let best: { store: string; mult: number } | null = null;
  for (const s of stores) {
    const st = STORES[s];
    if (!st) continue;
    if (ing.fresh && !st.fresh) continue; // bahan segar tidak dijual di sini
    if (ing.only && !ing.only.includes(s)) continue; // toko tertentu saja (buah, yoghurt)
    if (!best || st.mult < best.mult) best = { store: s, mult: st.mult };
  }
  return best;
}

function matchAny(k: string, terms: string[]): boolean {
  const ing = ING[k];
  const label = (ing ? ing.label : k).toLowerCase();
  return terms.some(t => label.includes(t) || k.includes(t));
}

function recipeKcal(r: Recipe): number {
  let sum = 0;
  for (const [k, q] of Object.entries(r.ing)) sum += q * (ING[k]?.kcal ?? 0);
  return sum;
}

function recipeCost(r: Recipe, inp: PlanInput): number {
  let c = 0;
  for (const [k, q] of Object.entries(r.ing)) {
    if (inp.pantry.includes(k)) continue;
    const ing = ING[k];
    const bs = bestStore(k, inp.stores);
    if (!ing || !bs) continue;
    c += q * ing.price * bs.mult;
  }
  return c;
}

function feasible(r: Recipe, inp: PlanInput): boolean {
  if (!r.tools.every(t => inp.tools.includes(t))) return false;
  // Tanpa rice cooker nasinya gak bisa dimasak → semua resep beras gugur
  if ("beras" in r.ing && !inp.tools.includes("ricecooker")) return false;
  for (const k of Object.keys(r.ing)) {
    const ing = ING[k];
    if (!ing) return false;
    if (ing.allergens.some(a => inp.allergies.includes(a))) return false;
    if (matchAny(k, inp.dislikes)) return false;
    if (!inp.pantry.includes(k) && !bestStore(k, inp.stores)) return false;
  }
  return true;
}

function likeScore(r: Recipe, inp: PlanInput): number {
  let s = inp.likes.some(t => r.name.toLowerCase().includes(t)) ? 1 : 0;
  if (Object.keys(r.ing).some(k => matchAny(k, inp.likes))) s += 1;
  return s;
}

function pantryScore(r: Recipe, inp: PlanInput): number {
  return Object.keys(r.ing).filter(k => inp.pantry.includes(k)).length;
}

/* =========================================================
   ALGORITMA PLANNER
   ========================================================= */

/**
 * Biaya dinilai terhadap laju harian (budget × 0,95 ÷ durasi ÷ orang),
 * bukan absolut: di bawah laju justru mendapat bonus kecil supaya budget
 * longgar dipakai untuk menu berkualitas; di atas laju dihukum makin
 * tajam (diperberat lagi oleh bobot `w` saat over budget).
 */
function costTerm(projected: number, pace: number, w: number): number {
  if (!(pace > 0)) return 0;
  const ratio = projected / pace;
  return ratio <= 1 ? ratio * 1.2 : -(ratio - 1) * 6 * w;
}

/**
 * Resep boleh mengisi slot. Siang & malam wajib nasi bila ada rice cooker;
 * tanpa rice cooker bebas — resep beras memang sudah gugur di `feasible`.
 */
function fitsSlot(r: Recipe, slot: MealSlotKey, inp: PlanInput): boolean {
  if (!r.meals.includes(slot)) return false;
  if (slot === "sarapan") return true;
  return inp.tools.includes("ricecooker") ? "beras" in r.ing : !("beras" in r.ing);
}

/**
 * Brute force kombinasi sarapan+siang+malam (nama unik) yang masuk rentang
 * kalori dan biayanya tidak melewati `cap`. Dipakai repair hari yang bocor;
 * pilih yang termurah (kalori tercukupi tanpa membengkakkan belanja).
 */
function findDayCombination(
  pool: PlannedMeal[],
  inp: PlanInput,
  cap: number,
  target: number,
): [PlannedMeal, PlannedMeal, PlannedMeal] | null {
  const sarapan = pool.filter(r => fitsSlot(r, "sarapan", inp));
  const siang = pool.filter(r => fitsSlot(r, "siang", inp));
  const malam = pool.filter(r => fitsSlot(r, "malam", inp));
  let best: [PlannedMeal, PlannedMeal, PlannedMeal] | null = null;
  let bestCost = Infinity;
  let bestGap = Infinity;
  for (const b of sarapan) {
    for (const s of siang) {
      if (s.name === b.name) continue;
      for (const m of malam) {
        if (m.name === b.name || m.name === s.name) continue;
        const cost = b.cost + s.cost + m.cost;
        if (cost > cap || cost > bestCost) continue;
        const kcal = b.kcal + s.kcal + m.kcal;
        if (kcal < inp.kcalMin || kcal > inp.kcalMax) continue;
        const gap = Math.abs(kcal - target);
        if (cost < bestCost || gap < bestGap) {
          bestCost = cost;
          bestGap = gap;
          best = [b, s, m];
        }
      }
    }
  }
  return best;
}

function makePlan(inp: PlanInput, costWeight: number): PlanResult {
  const pool: PlannedMeal[] = RECIPES.filter(r => feasible(r, inp)).map(r => ({
    ...r,
    kcal: recipeKcal(r),
    cost: recipeCost(r, inp),
  }));
  if (!pool.length) {
    return {
      ok: false,
      error:
        "Gak ada resep yang cocok 😵 Coba tambah alat masak, kurangi pantangan, atau nambah tempat belanja.",
    };
  }

  const target = (inp.kcalMin + inp.kcalMax) / 2;
  const pace = (inp.budget * 0.95) / (inp.days * Math.max(1, inp.people));
  const budgetPerDay = inp.budget / (inp.days * Math.max(1, inp.people));
  // Kumulasi share tiap slot (0.25 → 0.60 → 1.00) untuk pantau kemajuan kalori hari
  const cumShare: number[] = [];
  {
    let acc = 0;
    for (const s of SLOTS) {
      acc += s.share;
      cumShare.push(acc);
    }
  }
  const lastUsed: Record<string, number> = {};
  const dayList: DayPlan[] = [];
  const warnings: string[] = [];

  for (let d = 0; d < inp.days; d++) {
    const today = new Set<string>();
    const meals = {} as Record<MealSlotKey, PlannedMeal | null>;
    let dayCost = 0;
    let dayKcal = 0;

    for (const [si, slot] of SLOTS.entries()) {
      const st = target * slot.share;
      const cands = pool.filter(r => fitsSlot(r, slot.key, inp) && !today.has(r.name));
      if (!cands.length) {
        meals[slot.key] = null;
        warnings.push(`Hari ${d + 1} (${slot.label.toLowerCase()}): resepnya gak ada yang cocok nih.`);
        continue;
      }
      let best: PlannedMeal | null = null;
      let bestScore = -Infinity;
      for (const r of cands) {
        // Variasi: resep yang paling lama tidak dipakai menang (round-robin),
        // menekan pola siklus yang berulang tiap 3 hari.
        const prev = lastUsed[r.name];
        const since = prev === undefined ? 99 : d - prev;
        // Jangan biarkan hari tertinggal dari kalori minimum sejak awal
        const shortfall = Math.max(0, inp.kcalMin * cumShare[si]! - (dayKcal + r.kcal));
        const score =
          -Math.abs(r.kcal - st) / st * 3 -
          (shortfall / inp.kcalMin) * 6 +
          likeScore(r, inp) * 2 +
          pantryScore(r, inp) * 0.5 +
          costTerm(dayCost + r.cost, pace, costWeight) +
          Math.min(since, 5) * 0.7 +
          Math.random() * 0.5;
        if (score > bestScore) {
          bestScore = score;
          best = r;
        }
      }
      if (!best) {
        meals[slot.key] = null;
        continue;
      }
      meals[slot.key] = best;
      today.add(best.name);
      dayCost += best.cost;
      dayKcal += best.kcal;
    }

    // —— Repair kalori: bila hari di luar rentang, cari kombinasi 3 resep
    //    unik yang masuk rentang dan tidak melewati anggaran harian penuh
    //    (bukan laju 0,95 — masih ada sisa untuk pembulatan belanja).
    //    Tidak ada kombinasi = budget/pool memang tidak mendukung → warning.
    let kcal = 0;
    for (const m of Object.values(meals)) kcal += m ? m.kcal : 0;
    let cost = dayCost;
    if ((kcal < inp.kcalMin || kcal > inp.kcalMax) && meals.sarapan && meals.siang && meals.malam) {
      const fix = findDayCombination(pool, inp, Math.max(budgetPerDay, dayCost), target);
      if (fix) {
        meals.sarapan = fix[0];
        meals.siang = fix[1];
        meals.malam = fix[2];
        kcal = fix[0].kcal + fix[1].kcal + fix[2].kcal;
        cost = fix[0].cost + fix[1].cost + fix[2].cost;
        today.clear();
        for (const f of fix) today.add(f.name);
      }
    }

    dayList.push({ meals, kcal, cost });
    for (const m of Object.values(meals)) if (m) lastUsed[m.name] = d;

    if (kcal < inp.kcalMin || kcal > inp.kcalMax) {
      warnings.push(
        `Hari ${d + 1}: totalnya ${Math.round(kcal)} kkal, belum masuk rentang ${inp.kcalMin}–${inp.kcalMax} nih.`,
      );
    }
  }

  // Daftar belanja: total kebutuhan semua porsi, bahan pantry dikecualikan
  const need: Record<string, number> = {};
  for (const day of dayList) {
    for (const m of Object.values(day.meals)) {
      if (!m) continue;
      for (const [k, q] of Object.entries(m.ing)) need[k] = (need[k] || 0) + q * inp.people;
    }
  }

  const shop: Record<string, ShoppingItem[]> = {};
  let total = 0;
  for (const [k, q] of Object.entries(need)) {
    if (inp.pantry.includes(k)) continue;
    const ing = ING[k];
    const bs = bestStore(k, inp.stores);
    if (!ing || !bs) continue;
    const cost = Math.round((q * ing.price * bs.mult) / 100) * 100;
    total += cost;
    (shop[bs.store] ||= []).push({ k, q, cost });
  }

  return { ok: true, days: dayList, shop, total, warnings };
}

/** Jika biaya > budget, naikkan bobot biaya lalu buat ulang plan. */
function planWithBudget(inp: PlanInput): PlanResult {
  let w = 1;
  let plan = makePlan(inp, w);
  let bestOver: Extract<PlanResult, { ok: true }> | null = null;
  for (let i = 0; i < 10; i++) {
    if (!plan.ok) return plan;
    if (plan.total <= inp.budget) return plan;
    if (!bestOver || plan.total < bestOver.total) bestOver = plan;
    w += 1.5;
    plan = makePlan(inp, w);
  }
  if (plan.ok) {
    if (plan.total <= inp.budget) return plan;
    if (!bestOver || plan.total < bestOver.total) bestOver = plan;
  }
  if (bestOver) {
    bestOver.warnings.push("Budgetnya kurang buat plan seini. Coba naikin budget atau kurangi hari/orangnya.");
    return bestOver;
  }
  return plan;
}

/** Satu pintu masuk algoritma: dari jawaban form ke rencana. */
export function createPlan(a: Answers): PlanResult {
  return planWithBudget(toPlanInput(a));
}

/* =========================================================
   VALIDASI PER LANGKAH (dipanggil UI sebelum lanjut)
   ========================================================= */

export function validateStep(step: StepKey, a: Answers): string[] {
  const errors: string[] = [];
  if (step === "stores" && a.stores.length === 0) {
    errors.push("Pilih satu tempat belanja dulu ya.");
  }
  if (step === "target") {
    if (!(a.people >= 1)) errors.push("Jumlah orang minimal 1 ya.");
    if (!Number.isFinite(a.days) || a.days < 1 || a.days > 14) errors.push("Durasi harus 1–14 hari.");
    if (!(Number.isFinite(a.kcalMin) && a.kcalMin > 0 && a.kcalMin <= a.kcalMax)) {
      errors.push("Range kalori-nya gak valid, cek lagi.");
    }
    if (!(Number.isFinite(a.budget) && a.budget > 0)) errors.push("Budget harus lebih dari 0.");
  }
  return errors;
}
