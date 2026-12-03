import { useState, type FormEvent } from "react";
import { ALLERGENS, ING, STORES, TOOLS, parseTerms, type Answers } from "./planner";

type Patch = (p: Partial<Answers>) => void;

/* =========================================================
   KOMPONEN BERSAMA
   ========================================================= */

function CheckGrid({
  items,
  value,
  onChange,
}: {
  items: [string, string][];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="check-grid">
      {items.map(([k, label]) => {
        const on = value.includes(k);
        return (
          <label key={k} className={"check-card" + (on ? " is-on" : "")}>
            <input
              type="checkbox"
              checked={on}
              onChange={() => onChange(on ? value.filter(x => x !== k) : [...value, k])}
            />
            <span className="check-mark" aria-hidden="true">✓</span>
            <span className="check-text">{label}</span>
          </label>
        );
      })}
    </div>
  );
}

function ChipGroup({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (term: string) => void;
}) {
  return (
    <div className="chips">
      {options.map(t => {
        const on = selected.includes(t);
        const text = t.charAt(0).toUpperCase() + t.slice(1);
        return (
          <button
            key={t}
            type="button"
            className={"chip" + (on ? " is-on" : "")}
            aria-pressed={on}
            onClick={() => onToggle(t)}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}

/** Input teks opsional + tombol, untuk kata yang tidak ada di daftar cepat. */
function AddTermForm({
  placeholder,
  existing,
  onAdd,
}: {
  placeholder: string;
  existing: string[];
  onAdd: (term: string) => void;
}) {
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim().toLowerCase();
    if (!t) return;
    if (!existing.includes(t)) onAdd(t);
    setText("");
  };
  return (
    <form className="add-term" onSubmit={submit}>
      <input
        type="text"
        name="tambah"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button type="submit" className="btn btn-ghost">Tambah</button>
    </form>
  );
}

function PresetChips({ chips }: { chips: { label: string; on: boolean; pick: () => void }[] }) {
  return (
    <div className="chips">
      {chips.map(c => (
        <button
          key={c.label}
          type="button"
          className={"chip" + (c.on ? " is-on" : "")}
          aria-pressed={c.on}
          onClick={c.pick}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

function NumberField({
  label,
  name,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  name: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="field field-inline">
      <span className="field-label">{label}</span>
      <input
        type="number"
        name={name}
        inputMode="numeric"
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : ""}
        onChange={e => onChange(e.target.valueAsNumber)}
      />
    </label>
  );
}

/* =========================================================
   LAYAR START
   ========================================================= */

export function StartScreen({ onStart }: { onStart: () => void }) {
  const perks = [
    { icon: "🎯", title: "6 langkah doang", desc: "Satu pertanyaan satu layar, ketuk Lanjut terus." },
    { icon: "💰", title: "Aman di budget", desc: "Plan auto dijaga biar gak nembus budget." },
    { icon: "🛒", title: "Belanjaan ready", desc: "Udah dibagi per toko, stok rumah gak usah dibeli." },
  ];
  return (
    <section className="start">
      <div className="hero">
        <div className="hero-emoji" aria-hidden="true">🥗</div>
        <h1>Meal Planner Hemat</h1>
        <p className="lede">
          Menu sarapan, siang, sampe malam buat seminggu ke depan — pas di kantong, pas di kalori.
        </p>
      </div>
      <ul className="perks">
        {perks.map(p => (
          <li className="perk" key={p.title}>
            <span className="perk-icon" aria-hidden="true">{p.icon}</span>
            <span>
              <b>{p.title}</b>
              <span className="hint">{p.desc}</span>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-primary btn-lg" onClick={onStart}>
        Gas mulai 🚀
      </button>
      <p className="hint center">Cuma 6 langkah, belom nyampe 2 menit.</p>
    </section>
  );
}

/* =========================================================
   LANGKAH-LANGKAH FORM
   ========================================================= */

export function StoresStep({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return <CheckGrid items={Object.entries(STORES).map(([k, s]) => [k, s.label])} value={value} onChange={onChange} />;
}

export function ToolsStep({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <>
      <CheckGrid items={Object.entries(TOOLS)} value={value} onChange={onChange} />
      <p className="hint">
        Belum punya alatnya? Biarin aja — resep yang butuh alat itu auto di-skip. Rice cooker udah
        dicentang bawaan: kalau gak punya, buang centangnya, opsi nasi otomatis gak muncul.
      </p>
    </>
  );
}

export function PantryStep({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const items = Object.entries(ING).filter(
    ([, v]) => !term || v.label.toLowerCase().includes(term),
  );
  return (
    <>
      <label className="search">
        <span className="sr-only">Cari bahan</span>
        <input
          type="search"
          name="cari-bahan"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Cari bahan… (mis. telur)"
        />
      </label>
      {items.length ? (
        <CheckGrid items={items.map(([k, v]) => [k, v.label])} value={value} onChange={onChange} />
      ) : (
        <p className="empty">Gak ada bahan yang cocok sama “{q}”.</p>
      )}
      <p className="hint">
        <b>{value.length}</b> bahan dianggap udah ada di rumah, jadi gak masuk daftar belanja.
      </p>
    </>
  );
}

const KCAL_PRESETS = [
  { label: "Diet · 1500", min: 1500, max: 1800 },
  { label: "Normal · 1800", min: 1800, max: 2200 },
  { label: "Aktif · 2200", min: 2200, max: 2500 },
];
const DAY_PRESETS = [3, 7, 14];
const PEOPLE_PRESETS = [1, 2, 3, 4];
const BUDGET_PRESETS = [
  { label: "Rp 300.000", v: 300000 },
  { label: "Rp 500.000", v: 500000 },
  { label: "Rp 1.000.000", v: 1000000 },
];

export function TargetStep({ value, onChange }: { value: Answers; onChange: Patch }) {
  return (
    <div className="field-groups">
      <fieldset className="fgroup">
        <legend>Kalori per orang / hari</legend>
        <PresetChips
          chips={KCAL_PRESETS.map(p => ({
            label: p.label,
            on: value.kcalMin === p.min && value.kcalMax === p.max,
            pick: () => onChange({ kcalMin: p.min, kcalMax: p.max }),
          }))}
        />
        <div className="field-row">
          <NumberField label="Minimum" name="kcal-min" value={value.kcalMin} min={1} onChange={v => onChange({ kcalMin: v })} />
          <NumberField label="Maksimum" name="kcal-max" value={value.kcalMax} min={1} onChange={v => onChange({ kcalMax: v })} />
        </div>
      </fieldset>

      <fieldset className="fgroup">
        <legend>Jumlah orang</legend>
        <PresetChips
          chips={PEOPLE_PRESETS.map(n => ({
            label: `${n} orang`,
            on: value.people === n,
            pick: () => onChange({ people: n }),
          }))}
        />
        <div className="field-row">
          <NumberField label="Jumlah orang" name="people" value={value.people} min={1} max={99} onChange={v => onChange({ people: v })} />
        </div>
      </fieldset>

      <fieldset className="fgroup">
        <legend>Durasi</legend>
        <PresetChips
          chips={DAY_PRESETS.map(n => ({
            label: `${n} hari`,
            on: value.days === n,
            pick: () => onChange({ days: n }),
          }))}
        />
        <div className="field-row">
          <NumberField label="Jumlah hari (1–14)" name="days" value={value.days} min={1} max={14} onChange={v => onChange({ days: v })} />
        </div>
      </fieldset>

      <fieldset className="fgroup">
        <legend>Budget belanja</legend>
        <PresetChips
          chips={BUDGET_PRESETS.map(b => ({
            label: b.label,
            on: value.budget === b.v,
            pick: () => onChange({ budget: b.v }),
          }))}
        />
        <div className="field-row">
          <NumberField label="Budget total (Rp)" name="budget" value={value.budget} min={1} onChange={v => onChange({ budget: v })} />
        </div>
      </fieldset>
    </div>
  );
}

export function AllergiesStep({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <>
      <CheckGrid items={Object.entries(ALLERGENS)} value={value} onChange={onChange} />
      <p className="hint">Gak ada alergi? Langsung lanjut aja, daftarnya boleh kosong.</p>
    </>
  );
}

const LIKE_CHIPS = ["telur", "tempe", "tahu", "ayam", "ikan", "sapi", "sosis", "mie", "roti", "kentang", "jagung", "tomat", "bayam", "santan", "susu", "pisang"];
const DISLIKE_CHIPS = ["telur", "tempe", "tahu", "ayam", "ikan", "sapi", "kol", "bayam", "kangkung", "mie", "kacang", "cabai", "santan", "susu", "kecap"];

export function PreferencesStep({ value, onChange }: { value: Answers; onChange: Patch }) {
  const likes = parseTerms(value.likes);
  const dislikes = parseTerms(value.dislikes);
  const toggle = (list: string[], term: string) =>
    (list.includes(term) ? list.filter(t => t !== term) : [...list, term]).join(", ");

  return (
    <div className="field-groups">
      <fieldset className="fgroup">
        <legend>😋 Suka</legend>
        <ChipGroup
          options={LIKE_CHIPS}
          selected={likes}
          onToggle={t => onChange({ likes: toggle(likes, t) })}
        />
        <AddTermForm
          placeholder="Makanan lain yang suka…"
          existing={likes}
          onAdd={t => onChange({ likes: [...likes, t].join(", ") })}
        />
      </fieldset>

      <fieldset className="fgroup">
        <legend>🙅 Tidak suka</legend>
        <ChipGroup
          options={DISLIKE_CHIPS}
          selected={dislikes}
          onToggle={t => onChange({ dislikes: toggle(dislikes, t) })}
        />
        <AddTermForm
          placeholder="Makanan lain yang benci…"
          existing={dislikes}
          onAdd={t => onChange({ dislikes: [...dislikes, t].join(", ") })}
        />
      </fieldset>
      <p className="hint">Tinggal ketuk chipnya, gak perlu ngetik.</p>
    </div>
  );
}
