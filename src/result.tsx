import { useState } from "react";
import { BASE_MEAL_BELI, ING, SLOTS, STORES, type Answers, type PlannedMeal, type PlanResult } from "./planner";

type Plan = Extract<PlanResult, { ok: true }>;
type TabKey = "ringkasan" | "jadwal" | "belanja";

const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
const num = (n: number) => Math.round(n).toLocaleString("id-ID");

/** Ringkasan bahan per porsi supaya user melihat porsi nasi & lauknya. */
function mealIngredients(meal: PlannedMeal): string {
  const keys = Object.keys(meal.ing);
  const parts = keys.slice(0, 5).map(k => {
    const ing = ING[k];
    if (!ing) return null;
    // "beras" tampil sebagai nasi karena itu yang dimakan user
    const label = k === "beras" ? "nasi" : ing.label.toLowerCase();
    return `${label} ${num(meal.ing[k]!)} ${ing.unit}`;
  }).filter((x): x is string => x !== null);
  return parts.join(" · ") + (keys.length > 5 ? " …" : "");
}

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: "ringkasan", label: "Ringkasan", icon: "📊" },
  { key: "jadwal", label: "Jadwal", icon: "📅" },
  { key: "belanja", label: "Belanja", icon: "🛒" },
];

function Summary({ plan, answers }: { plan: Plan; answers: Answers }) {
  const days = plan.days.length;
  const baseline = answers.people * days * 3 * BASE_MEAL_BELI;
  const hemat = baseline - plan.total;
  const pct = baseline ? Math.round((hemat / baseline) * 100) : 0;
  const sisa = answers.budget - plan.total;
  const over = sisa < 0;

  return (
    <>
      <div className="stats">
        <div className="stat">
          Estimasi belanja
          <b>{rp(plan.total)}</b>
        </div>
        <div className="stat">
          Budget
          <b>{rp(answers.budget)}</b>
        </div>
        <div className={"stat" + (over ? " is-bad" : "")}>
          {over ? "Kelebihan" : "Sisa budget"}
          <b>{rp(Math.abs(sisa))}</b>
        </div>
        <div className="stat is-good">
          Hemat vs beli jadi
          <b>
            {rp(Math.max(hemat, 0))} <span className="stat-pct">({Math.max(pct, 0)}%)</span>
          </b>
        </div>
      </div>

      <p className="hint">
        Pembanding: beli jadi {rp(BASE_MEAL_BELI)}/porsi × 3 porsi × {answers.people} orang × {days} hari ={" "}
        {rp(baseline)}.
      </p>

      {plan.warnings.length > 0 && (
        <div className="warn-list">
          {plan.warnings.map(w => (
            <div className="warn" key={w}>
              ⚠️ {w}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function Schedule({ plan, answers }: { plan: Plan; answers: Answers }) {
  return (
    <div className="day-list">
      {plan.days.map((d, i) => (
        <article className="day-card" key={i}>
          <header className="day-head">
            <h3>Hari {i + 1}</h3>
            <span className="day-meta">
              {num(d.kcal)} kkal · {rp(d.cost * answers.people)}
            </span>
          </header>
          {SLOTS.map(slot => {
            const meal = d.meals[slot.key];
            return (
              <div className="meal-row" key={slot.key}>
                <span className="meal-slot">{slot.label}</span>
                <span className="meal-body">
                  <span className="meal-name">{meal ? meal.name : "—"}</span>
                  {meal && <span className="meal-ing">{mealIngredients(meal)}</span>}
                </span>
              </div>
            );
          })}
        </article>
      ))}
      <p className="hint">Estimasi biaya per hari adalah bahan untuk seluruh orang, sebelum dibagi ke daftar belanja.</p>
    </div>
  );
}

function Shopping({ plan, answers }: { plan: Plan; answers: Answers }) {
  const stores = Object.entries(plan.shop);
  return (
    <>
      {stores.map(([s, items]) => {
        const label = STORES[s]?.label ?? s;
        const subtotal = items.reduce((a, b) => a + b.cost, 0);
        return (
          <section className="shop-card" key={s}>
            <h3>🛒 {label}</h3>
            <ul className="shop-list">
              {[...items]
                .sort((a, b) => b.cost - a.cost)
                .map(it => {
                  const ing = ING[it.k];
                  if (!ing) return null;
                  return (
                    <li className="shop-item" key={it.k}>
                      <span className="shop-name">{ing.label}</span>
                      <span className="shop-qty">
                        {num(it.q)} {ing.unit}
                      </span>
                      <span className="shop-cost">{rp(it.cost)}</span>
                    </li>
                  );
                })}
            </ul>
            <div className="shop-total">
              <span>Subtotal</span>
              <b>{rp(subtotal)}</b>
            </div>
          </section>
        );
      })}

      {answers.pantry.length > 0 && (
        <section className="shop-card shop-card-note">
          <h3>🏪 Dari stok rumah (tidak dibeli)</h3>
          <p className="hint">
            {answers.pantry.map(k => ING[k]?.label ?? k).join(", ")}. Pastikan stoknya cukup untuk {plan.days.length}{" "}
            hari.
          </p>
        </section>
      )}
    </>
  );
}

export function ResultScreen({ plan, answers }: { plan: Plan; answers: Answers }) {
  const [tab, setTab] = useState<TabKey>("ringkasan");

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Hasil plan">
        {TABS.map(t => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={"tab" + (tab === t.key ? " is-on" : "")}
            onClick={() => setTab(t.key)}
          >
            <span aria-hidden="true">{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      <div className="panel" role="tabpanel">
        {tab === "ringkasan" && <Summary plan={plan} answers={answers} />}
        {tab === "jadwal" && <Schedule plan={plan} answers={answers} />}
        {tab === "belanja" && <Shopping plan={plan} answers={answers} />}
      </div>
    </>
  );
}
