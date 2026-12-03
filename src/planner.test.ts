import { describe, expect, test } from "bun:test";
import { createPlan, DEFAULT_ANSWERS, ING, validateStep, type Answers } from "./planner";

const short: Answers = { ...DEFAULT_ANSWERS, days: 3, people: 2 };

describe("createPlan", () => {
  test("menghasilkan rencana sesuai durasi dan estimasi biaya", () => {
    const plan = createPlan(short);
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    expect(plan.days).toHaveLength(3);
    expect(plan.total).toBeGreaterThan(0);
    expect(Object.keys(plan.shop).length).toBeGreaterThan(0);
  });

  test("bahan pantry tidak masuk daftar belanja", () => {
    const plan = createPlan(short);
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    const belanja = Object.values(plan.shop).flat().map(i => i.k);
    for (const k of short.pantry) expect(belanja).not.toContain(k);
  });
});

describe("validateStep", () => {
  test("menolak input yang tidak valid", () => {
    expect(validateStep("stores", { ...DEFAULT_ANSWERS, stores: [] })).toHaveLength(1);
    expect(validateStep("target", { ...DEFAULT_ANSWERS, days: 0 })).toHaveLength(1);
    expect(validateStep("target", { ...DEFAULT_ANSWERS, kcalMin: 3000 })).toHaveLength(1);
    expect(validateStep("target", { ...DEFAULT_ANSWERS, budget: 0 })).toHaveLength(1);
  });

  test("menerima input default", () => {
    expect(validateStep("stores", DEFAULT_ANSWERS)).toHaveLength(0);
    expect(validateStep("target", DEFAULT_ANSWERS)).toHaveLength(0);
  });
});

/* Regresi atas temuan pengujian user:
   1. budget longgar tidak dipakai & menu itu-itu (siklus 3 hari)
   2. siang/malam kadang tanpa nasi
   3. kalori di bawah minimum padahal budget masih ada            */
describe("kualitas plan", () => {
  test("hari memenuhi kalori minimum selama budget mencukupi", () => {
    const skenario: Answers[] = [
      { ...DEFAULT_ANSWERS, budget: 200000, people: 1, pantry: [] },
      { ...DEFAULT_ANSWERS, budget: 500000, people: 1, pantry: [] },
      { ...DEFAULT_ANSWERS, budget: 300000, people: 1, pantry: ["minyak", "garam"] },
      { ...DEFAULT_ANSWERS, budget: 200000, pantry: ["minyak", "garam"] },
    ];
    for (const a of skenario) {
      const plan = createPlan(a);
      expect(plan.ok).toBe(true);
      if (!plan.ok) return;
      for (const d of plan.days) expect(d.kcal).toBeGreaterThanOrEqual(a.kcalMin);
    }
  });

  test("siang & malam selalu menyajikan nasi (dengan rice cooker)", () => {
    const kombinasiAlat = [
      ["kompor", "wajan", "panci", "ricecooker"],
      ["kompor", "panci", "ricecooker"],
      ["kompor", "wajan", "ricecooker"],
    ];
    for (const tools of kombinasiAlat) {
      const plan = createPlan({ ...DEFAULT_ANSWERS, days: 7, pantry: ["minyak", "garam"], tools });
      expect(plan.ok).toBe(true);
      if (!plan.ok) return;
      for (const d of plan.days) {
        for (const slot of ["siang", "malam"] as const) {
          const m = d.meals[slot];
          expect(m).not.toBeNull();
          expect(m && "beras" in m.ing).toBe(true);
        }
      }
    }
  });

  test("tanpa rice cooker: nasi hilang total, tapi siang/malam tetap terisi", () => {
    const plan = createPlan({
      ...DEFAULT_ANSWERS,
      days: 7,
      tools: ["kompor", "wajan", "panci"],
      pantry: ["minyak", "garam"],
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    for (const d of plan.days) {
      for (const slot of ["sarapan", "siang", "malam"] as const) {
        const m = d.meals[slot];
        expect(m).not.toBeNull();
        expect(m && "beras" in m.ing).toBe(false);
      }
    }
  });

  test("oven: siang/malam diisi resep oven saat alatnya dicentang", () => {
    const plan = createPlan({
      ...DEFAULT_ANSWERS,
      days: 7,
      tools: ["ricecooker", "oven"],
      pantry: [],
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    for (const d of plan.days) {
      for (const slot of ["siang", "malam"] as const) {
        const m = d.meals[slot];
        expect(m).not.toBeNull();
        expect(m && m.tools.includes("oven")).toBe(true);
      }
    }
  });

  test("grill: ikan bakar/BBQ muncul saat alatnya dicentang", () => {
    const plan = createPlan({
      ...DEFAULT_ANSWERS,
      days: 7,
      tools: ["ricecooker", "grill"],
      pantry: ["minyak", "garam"],
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    const namaBakar = /bakar|BBQ|sate/i;
    let ada = 0;
    for (const d of plan.days) {
      for (const slot of ["siang", "malam"] as const) {
        const m = d.meals[slot];
        expect(m).not.toBeNull();
        expect(m && m.tools.includes("grill")).toBe(true);
        if (m && namaBakar.test(m.name)) ada++;
      }
    }
    expect(ada).toBeGreaterThan(0);
  });

  test("juicer: opsi jus & smoothie muncul saat alat dicentang", () => {
    const plan = createPlan({
      ...DEFAULT_ANSWERS,
      days: 14,
      tools: ["kompor", "wajan", "panci", "ricecooker", "juicer"],
      pantry: ["minyak", "garam"],
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    const jus = plan.days
      .flatMap(d => [d.meals.sarapan, d.meals.siang, d.meals.malam])
      .filter(m => m && m.tools.includes("juicer"));
    expect(jus.length).toBeGreaterThan(0);
  });

  test("buah & yoghurt tidak pernah dibeli di warung/minimarket lokal", () => {
    // Semua bahan ber-`only` tidak terjual di warung/minimarket → resepnya harus gugur
    const terlarang = Object.keys(ING).filter(k => {
      const only = ING[k]!.only;
      return only && !only.some(s => s === "warung" || s === "minimarket");
    });
    const plan = createPlan({
      ...DEFAULT_ANSWERS,
      days: 7,
      stores: ["warung", "minimarket"],
      tools: ["kompor", "wajan", "panci", "ricecooker", "juicer"],
      pantry: ["minyak", "garam"],
    });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    for (const d of plan.days)
      for (const s of ["sarapan", "siang", "malam"] as const) {
        const m = d.meals[s];
        if (!m) continue;
        for (const k of Object.keys(m.ing)) expect(terlarang).not.toContain(k);
        expect(m.tools.includes("juicer")).toBe(false); // semua resep juicer butuh buah/yoghurt
      }

    // Yoghurt hanya di indomaret/alfamart/supermarket → tanpa toko itu tak ada smoothie
    const p2 = createPlan({
      ...DEFAULT_ANSWERS,
      days: 7,
      stores: ["pasar"],
      tools: ["kompor", "wajan", "panci", "ricecooker", "juicer"],
      pantry: ["minyak", "garam"],
    });
    expect(p2.ok).toBe(true);
    if (!p2.ok) return;
    for (const d of p2.days)
      for (const s of ["sarapan", "siang", "malam"] as const) {
        const m = d.meals[s];
        if (m) expect("yoghurt" in m.ing).toBe(false);
      }
  });

  test("menu bervariasi — tidak berputar dalam siklus 3 hari", () => {
    const plan = createPlan({ ...DEFAULT_ANSWERS, days: 7, pantry: ["minyak", "garam"] });
    expect(plan.ok).toBe(true);
    if (!plan.ok) return;
    const namaHari = (i: number) =>
      (["sarapan", "siang", "malam"] as const).map(s => plan.days[i]!.meals[s]?.name).join("|");
    expect(namaHari(0)).not.toBe(namaHari(3));
    const unik = new Set(
      plan.days.flatMap(d =>
        (["sarapan", "siang", "malam"] as const).map(s => d.meals[s]?.name).filter(Boolean),
      ),
    );
    expect(unik.size).toBeGreaterThanOrEqual(12);
  });

  test("total belanja tidak melebihi budget bila budget masuk akal", () => {
    for (const budget of [150000, 200000, 500000]) {
      const plan = createPlan({ ...DEFAULT_ANSWERS, budget, people: 1, pantry: [] });
      expect(plan.ok).toBe(true);
      if (!plan.ok) return;
      expect(plan.total).toBeLessThanOrEqual(budget);
    }
  });
});
