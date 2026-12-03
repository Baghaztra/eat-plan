# 🥗 Meal Planner Hemat

Aplikasi web untuk membuat rencana makan (sarapan, siang, malam) beberapa hari ke depan — yang pas di kalori, sesuai budget, dan lengkap dengan daftar belanja per toko. Data bahan yang sudah ada di rumah dianggap gratis, sehingga penghematan benar-benar terasa.

Dibangun dengan **Bun + React 19 + TypeScript**, tanpa dependensi tambahan sama sekali (tanpa CSS framework, tanpa router, tanpa library UI).

---

## Daftar isi

- [Cara pakai](#cara-pakai)
- [Fitur](#fitur)
- [Alur pengguna](#alur-pengguna)
- [Tech stack](#tech-stack)
- [Instalasi & menjalankan](#instalasi--menjalankan)
- [Struktur file](#struktur-file)
- [Arsitektur: UI dipisah dari algoritma](#arsitektur-ui-dipisah-dari-algoritma)
- [Pengujian](#pengujian)
- [Mengubah data (harga, resep, bahan)](#mengubah-data-harga-resep-bahan)

---

## Cara pakai

1. Tekan **Mulai** di halaman depan.
2. Jawab 6 langkah singkat (satu pertanyaan per layar), tekan **Lanjut**. Hampir semua jawaban berupa **ketukan** — preset, chip, dan kartu checkbox — jadi tidak ada yang perlu diketik.
3. Tekan **Buat Plan ✨** untuk melihat hasil.
4. Hasil dibagi 3 tab: **Ringkasan** (angka & peringatan), **Jadwal** (menu per hari), **Belanja** (daftar per toko).
5. Bisa **Ubah pengaturan** (data jawaban tetap tersimpan) atau **Mulai baru**.

---

## Fitur

- **Wizard 6 langkah**, bukan satu halaman panjang — progres terlihat, bisa mundur tanpa kehilangan jawaban, validasi muncul di langkah yang bermasalah.
- **Input tap-tap**: preset durasi/orang/kalori/budget, chip suka-tidak suka, kartu checkbox besar, dan kotak cari untuk 42 bahan di dapur. Teks hanya tersedia sebagai pilihan tambahan bila daftar chip tidak mencukupi.
- **Algoritma budget**: biaya dinilai terhadap laju harian (budget ÷ durasi ÷ orang) — budget longgar justru mendorong menu berkualitas, dan bila total melebihi budget plan dibuat ulang otomatis dengan bobot biaya yang lebih berat (maksimum 10 percobaan; bila semuanya masih lebih, percobaan yang paling mendekati budget yang dipakai).
- **Jaminan kalori**: seleksi memantau kemajuan kalori sepanjang hari, dan hari yang bocor diperbaiki dengan kombinasi resep terbaik yang masih muat anggaran.
- **Nasi wajib di siang & malam bila ada rice cooker**: dengan rice cooker, siang/malam selalu berisi nasi; tanpa rice cooker semua opsi nasi hilang dari menu **dan** daftar belanja, diisi resep bebas nasi (mie, roti, kentang-telur). Alat oven dan grill/bakar membuka resep khusus — ayam panggang, ikan bakar, sate, BBQ. Alat juicer membuka jus buah (jeruk, apel, pepaya, semangka, melon, nanas, jambu, anggur, alpukat) dan smoothie yoghurt sebagai sarapan. Tab Jadwal menampilkan bahan/porsi tiap menu.
- **Aturan toko per bahan**: buah tidak dijual di warung sembako & minimarket lokal (hanya pasar, Indomaret, Alfamart, supermarket); yoghurt hanya di Indomaret, Alfamart, dan supermarket — smoothie otomatis baru muncul kalau budget longgar.
- **Menu variatif**: resep yang paling lama tidak dipakai diprioritaskan, tidak ada lagi pola siklus 3 hari yang berulang.
- **Peringatan otomatis**: resep tidak cocok, kalori di luar target, budget kelebihan.
- **Daftar belanja per toko** dengan subtotal, plus catatan bahan dari stok rumah.
- **Responsif**: layout mobile-first, tombol navigasi menempel di bawah layar, area ketuk minimal 48px, input 16px (mencegah zoom otomatis di iOS), dan tetap nyaman di desktop (grid dua kolom).

---

## Alur pengguna

```
┌──────────────┐   Mulai   ┌────────────────────────────┐
│  Start       │ ────────▶ │ 1. Tempat belanja         │
│  (hero +     │           │ 2. Alat masak              │
│   CTA)       │           │ 3. Bahan di rumah          │
└──────────────┘           │ 4. Target & kebutuhan      │
       ▲                   │ 5. Pantangan alergi       │
       │ Kembali           │ 6. Preferensi             │
       │                   └─────────────┬──────────────┘
       │                                 │ Buat Plan
       │   Ubah pengaturan               ▼
       │                   ┌────────────────────────────┐
       └───────────────────│ Hasil (tab):               │
         Mulai baru        │ • Ringkasan                │
                           │ • Jadwal harian            │
                           │ • Belanja per toko         │
                           └────────────────────────────┘
```

---

## Tech stack

| Bagian | Pilihan | Alasan |
|---|---|---|
| Runtime & bundler | Bun | sudah dipakai template, dev server + test runner bawaan |
| UI | React 19 | komponen fungsional + hook saja |
| Bahasa | TypeScript strict | tanpa `any` di logika planner |
| Styling | CSS biasa di `src/index.css` | satu file global, token warna di `:root`, tanpa framework |
| State | `useState` lokal di `App.tsx` | tidak perlu state library/router |
| Test | `bun test` | bawaan Bun, tanpa instalasi |

---

## Instalasi & menjalankan

```bash
bun install      # sekali saja (hanya react, react-dom, types)
```

| Perintah | Fungsi |
|---|---|
| `bun dev` | server pengembangan + HMR (default http://localhost:3000) |
| `bun test` | jalankan smoke test planner |
| `bun run build` | build produksi ke folder `dist/` |
| `bun start` | jalankan server versi produksi |

---

## Struktur file

```
eat-plan/
├── src/
│   ├── index.html         # shell HTML (lang=id, meta, favicon emoji)
│   ├── frontend.tsx       # entry React: createRoot + import CSS global
│   ├── App.tsx            # PUSAT UI: state wizard, urutan langkah,
│   │                      #         validasi, progress, navigasi back/next
│   ├── steps.tsx          # layar-layar input (Start + 6 langkah) + komponen
│   │                      #         bersama: CheckGrid, ChipGroup, PresetChips
│   ├── result.tsx         # layar hasil bertab (Ringkasan/Jadwal/Belanja)
│   ├── planner.ts         # PUSAT LOGIKA: data + algoritma + validasi,
│   │                      #         bebas React/DOM
│   ├── planner.test.ts    # smoke test untuk planner
│   ├── index.ts           # server Bun (hanya serve index.html)
│   └── index.css          # seluruh styling aplikasi
├── package.json
├── tsconfig.json          # TypeScript strict
├── bunfig.toml            # env publik Bun
└── bun-env.d.ts           # deklarasi modul *.css / *.svg
```

---

## Arsitektur: UI dipisah dari algoritma

Aturan utamanya sederhana: **`planner.ts` tidak mengimpor React, dan file UI tidak menghitung apa pun.**

### `src/planner.ts`

| Bagian | Isi |
|---|---|
| Tipe data | `Answers` (jawaban form), `PlanInput` (siap olah), `PlanResult`, `DayPlan`, `ShoppingItem` |
| Data | `STORES`, `TOOLS`, `ALLERGENS`, `ING`, `RECIPES`, `SLOTS`, `DEFAULT_ANSWERS` |
| Helper | `parseTerms`, `toPlanInput`, `bestStore`, `feasible`, `recipeCost` |
| Algoritma | `createPlan(answers)` → satu pintu masuk, berisi `makePlan` + `planWithBudget` |
| Validasi | `validateStep(step, answers)` → daftar pesan error per langkah |

```ts
import { createPlan } from "./planner";

const plan = createPlan(answers);
if (plan.ok) {
  plan.days;   // rencana per hari
  plan.shop;   // daftar belanja per toko
  plan.total;  // total estimasi biaya
} else {
  plan.error;  // pesan untuk user
}
```

### File UI

| File | Tanggung jawab |
|---|---|
| `App.tsx` | state (`answers`, `step`, `screen`, `errors`), daftar `STEPS`, render shell + progress + tombol navigasi. Satu-satunya tempat yang memanggil `createPlan`. |
| `steps.tsx` | murni tampilan: menerima `value` + `onChange`, tidak tahu soal algoritma. |
| `result.tsx` | merender `PlanResult`, state hanya tab aktif. |
| `index.css` | semua gaya; komponen diberi nama kecil (`check-card`, `chip`, `day-card`, dll). |

Keuntungannya: menambah langkah baru = menambah satu entri di `STEPS` + satu komponen di `steps.tsx`; mengubah cara menghitung = sentuh `planner.ts` saja, dan test-nya sudah menunggu.

---

## Pengujian

```bash
bun test
```

Cakupan saat ini (`src/planner.test.ts`):

- `createPlan` menghasilkan rencana sebanyak durasi yang diminta, dengan total biaya dan daftar toko yang valid.
- Bahan yang ditandai ada di rumah **tidak** masuk daftar belanja.
- `validateStep` menolak input tidak valid (toko kosong, hari 0, kalori terbalik, budget 0) dan menerima input default.
- Setiap hari memenuhi kalori minimum selama budget mencukupi (regresi: dulu sering kurang padahal budget masih ada).
- Siang & malam selalu menyajikan nasi di semua kombinasi alat **saat rice cooker aktif**; tanpa rice cooker tidak ada nasi sama sekali dan semua slot tetap terisi.
- Dengan alat oven / grill, siang & malam diisi resep oven / bakaran (ayam panggang, ikan bakar, sate, BBQ).
- Dengan alat juicer, opsi jus buah & smoothie muncul sebagai sarapan.
- Buah tidak pernah dibeli di warung/minimarket lokal, dan yoghurt tidak pernah muncul tanpa toko yang menjualnya (Indomaret/Alfamart/supermarket).
- Menu 7 hari bervariasi — tidak berputar dalam siklus 3 hari.
- Total belanja tidak melebihi budget pada skenario yang wajar.

---

## Mengubah data (harga, resep, bahan)

Semua angka ada di `src/planner.ts`:

- **Harga & kalori bahan** → objek `ING` (`price` per satuan `unit`, `kcal` per satuan, `fresh` = dijual segar?, `allergens`, opsional `only` = daftar kunci toko yang menjualnya, mis. buah & yoghurt).
- **Kenaikan harga per toko** → `STORES[].mult` (1.0 = harga acuan) dan `fresh` (false = tidak jual bahan segar).
- **Resep** → `RECIPES`, takaran per porsi per orang. `tools` = alat wajib, `meals` = slot waktu yang boleh diisi.
- **Porsi kalori per waktu makan** → `SLOTS[].share` (0.25 + 0.35 + 0.40 = 1).
- **Pembanding hemat** → `BASE_MEAL_BELI` (biaya makan jadi per porsi).
- **Bahan bawaan yang dianggap sudah ada** → `DEFAULT_ANSWERS.pantry`.

> ⚠️ Harga dan kalori masih **angka perkiraan** untuk PoC. Ganti dengan data asli sebelum dipakai sungguhan. Skor pemilihan resep juga memakai `Math.random()` kecil (±0,5) dan bonus rotasi resep supaya variasi menunya tidak selalu sama.
