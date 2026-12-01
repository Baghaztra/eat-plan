import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  createPlan,
  DEFAULT_ANSWERS,
  validateStep,
  type Answers,
  type PlanResult,
  type StepKey,
} from "./planner";
import {
  AllergiesStep,
  PantryStep,
  PreferencesStep,
  StartScreen,
  StoresStep,
  TargetStep,
  ToolsStep,
} from "./steps";
import { ResultScreen } from "./result";

type Patch = (p: Partial<Answers>) => void;

type StepDef = {
  key: StepKey;
  title: string;
  desc: string;
  render: (a: Answers, patch: Patch) => ReactNode;
};

const STEPS: StepDef[] = [
  {
    key: "stores",
    title: "Tempat belanja",
    desc: "Pilih tempat yang biasa kamu datangi. Harga otomatis menyesuaikan tiap toko.",
    render: (a, patch) => <StoresStep value={a.stores} onChange={stores => patch({ stores })} />,
  },
  {
    key: "tools",
    title: "Alat masak yang dimiliki",
    desc: "Hanya resep yang bisa dimasak dengan alat berikut yang akan dipakai.",
    render: (a, patch) => <ToolsStep value={a.tools} onChange={tools => patch({ tools })} />,
  },
  {
    key: "pantry",
    title: "Bahan yang sudah ada di rumah",
    desc: "Bahan ini dianggap sudah dibeli, jadi tidak masuk daftar belanja.",
    render: (a, patch) => <PantryStep value={a.pantry} onChange={pantry => patch({ pantry })} />,
  },
  {
    key: "target",
    title: "Target & kebutuhan",
    desc: "Kalori, jumlah orang, durasi, dan budget. Cukup ketuk preset yang cocok.",
    render: (a, patch) => <TargetStep value={a} onChange={patch} />,
  },
  {
    key: "allergies",
    title: "Pantangan alergi",
    desc: "Resep yang mengandung alergi berikut otomatis dihindari.",
    render: (a, patch) => <AllergiesStep value={a.allergies} onChange={allergies => patch({ allergies })} />,
  },
  {
    key: "preferences",
    title: "Preferensi",
    desc: "Ketuk chip yang kamu suka atau tidak suka. Boleh dilewati.",
    render: (a, patch) => <PreferencesStep value={a} onChange={patch} />,
  },
];

const LAST = STEPS.length - 1;
type Screen = "start" | "form" | "result";

export function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(DEFAULT_ANSWERS);
  const [plan, setPlan] = useState<Extract<PlanResult, { ok: true }> | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Pindah layar: bawa fokus ke judul & kembali ke atas (khusus mobile)
  useEffect(() => {
    if (screen !== "start") headingRef.current?.focus();
    window.scrollTo(0, 0);
  }, [screen, step]);

  const patch = (p: Partial<Answers>) => setAnswers(a => ({ ...a, ...p }));

  const goBack = () => {
    setErrors([]);
    if (step === 0) setScreen("start");
    else setStep(s => s - 1);
  };

  const goNext = () => {
    const errs = validateStep(STEPS[step]!.key, answers);
    if (errs.length) {
      setErrors(errs);
      window.scrollTo(0, 0); // pastikan pesan error terlihat
      return;
    }
    setErrors([]);
    if (step < LAST) {
      setStep(s => s + 1);
      return;
    }
    const result = createPlan(answers);
    if (result.ok) {
      setPlan(result);
      setScreen("result");
    } else {
      setErrors([result.error]);
    }
  };

  const edit = () => {
    setErrors([]);
    setStep(0);
    setScreen("form");
  };

  const restart = () => {
    setAnswers(DEFAULT_ANSWERS);
    setPlan(null);
    setErrors([]);
    setStep(0);
    setScreen("start");
  };

  if (screen === "start") {
    return (
      <div className="app">
        <main className="start-wrap">
          <StartScreen onStart={() => setScreen("form")} />
        </main>
      </div>
    );
  }

  if (screen === "result" && plan) {
    return (
      <div className="app">
        <header className="topbar">
          <div className="topbar-inner">
            <span className="brand">🥗 Meal Planner Hemat</span>
          </div>
        </header>
        <main className="sheet sheet-wide">
          <h2 className="result-title">Rencana makan kamu</h2>
          <p className="lede">
            {plan.days.length} hari · {answers.people} orang · budget {answers.budget.toLocaleString("id-ID")}
          </p>
          <ResultScreen plan={plan} answers={answers} />
        </main>
        <footer className="nav nav-wide">
          <div className="nav-inner">
            <button type="button" className="btn btn-ghost" onClick={restart}>
              Mulai baru
            </button>
            <button type="button" className="btn btn-primary" onClick={edit}>
              Ubah pengaturan
            </button>
          </div>
        </footer>
      </div>
    );
  }

  const current = STEPS[step]!;
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="icon-btn" onClick={goBack} aria-label="Kembali">
            ←
          </button>
          <div
            className="progress"
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-label={`Langkah ${step + 1} dari ${STEPS.length}`}
          >
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
          <span className="step-count">
            {step + 1}/{STEPS.length}
          </span>
        </div>
      </header>

      <main className="sheet">
        <p className="eyebrow">Langkah {step + 1} dari {STEPS.length}</p>
        <h2 className="step-title" tabIndex={-1} ref={headingRef}>
          {current.title}
        </h2>
        <p className="lede">{current.desc}</p>

        {errors.length > 0 && (
          <ul className="errors" role="alert">
            {errors.map(e => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        {current.render(answers, patch)}
      </main>

      <footer className="nav">
        <div className="nav-inner">
          <button type="button" className="btn btn-ghost" onClick={goBack}>
            {step === 0 ? "Start" : "Kembali"}
          </button>
          <button type="button" className="btn btn-primary" onClick={goNext}>
            {step === LAST ? "Buat Plan ✨" : "Lanjut"}
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
