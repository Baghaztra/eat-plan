import { describe, expect, test } from "bun:test";
import { createPlan, DEFAULT_ANSWERS, validateStep, type Answers } from "./planner";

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
