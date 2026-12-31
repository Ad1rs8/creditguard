import React, { useMemo, useState } from "react";
import { predict } from "./model.js";

const FIELDS = [
  { label: "External score A (0 to 1)", min: 0, max: 1, step: "0.001" },
  { label: "External score B (0 to 1)", min: 0, max: 1, step: "0.001" },
  { label: "Age (years)", min: 18, max: 100, step: "1" },
  { label: "Years in current job", min: 0, max: 60, step: "0.1" },
  { label: "Annual income", min: 1, step: "1000" },
  { label: "Loan amount", min: 1, step: "1000" },
  { label: "Annual repayment", min: 0, step: "100" },
  { label: "Price of goods", min: 1, step: "1000" },
];
const DEFAULTS = ["0.5659", "0.5353", "43.1", "4.512", "147600", "514800", "24900", "450000"];

export default function App() {
  const [values, setValues] = useState(DEFAULTS);
  const [showDetails, setShowDetails] = useState(false);
  const numbers = values.map(Number);
  const valid = values.every(v => v.trim() !== "" && Number.isFinite(Number(v))) &&
    numbers.every(v => v >= 0) && numbers[0] <= 1 && numbers[1] <= 1 &&
    numbers[2] >= 18 && numbers[4] > 0 && numbers[5] > 0 && numbers[7] > 0 &&
    numbers[6] <= numbers[4] * 5;
  const probability = useMemo(() => valid ? predict(numbers) : null, [valid, values.join("|")]);
  const band = probability == null ? null : probability < 0.15
    ? { label: "Low risk", cls: "low" }
    : probability < 0.35 ? { label: "Medium risk", cls: "medium" }
    : { label: "High risk", cls: "high" };

  function update(index, value) {
    setValues(current => current.map((v, i) => i === index ? value : v));
  }

  return (
    <main className="page">
      <header className="hero">
        <div className="brand-mark">CG</div>
        <div>
          <p className="eyebrow">MACHINE LEARNING · CREDIT ANALYTICS</p>
          <h1>CreditGuard <span>AI</span></h1>
          <p className="subtitle">Understand loan default risk with an explainable ML-powered estimate.</p>
        </div>
      </header>

      <div className="notice"><strong>Portfolio demonstration:</strong> This model is for educational use only, not for actual lending or credit decisions. Some model features are held at training-set typical values.</div>

      <div className="layout">
        <section className="panel form-panel">
          <div className="panel-heading"><div><p className="eyebrow">APPLICANT PROFILE</p><h2>Loan details</h2></div><span className="step">01 / 02</span></div>
          <p className="muted">Enter the applicant's financial and employment details.</p>
          <div className="fields">
            {FIELDS.map((field, i) => <label className="field" key={field.label}>
              <span>{field.label}</span>
              <input type="number" min={field.min} max={field.max} step={field.step} value={values[i]} onChange={e => update(i, e.target.value)} />
            </label>)}
          </div>
          <button className="reset" type="button" onClick={() => setValues(DEFAULTS)}>Reset example values</button>
        </section>

        <section className="panel result-panel" aria-live="polite">
          <div className="panel-heading"><div><p className="eyebrow">MODEL OUTPUT</p><h2>Risk assessment</h2></div><span className="status-dot" /></div>
          {band ? <>
            <div className="score-label">Estimated default probability</div>
            <div className={`score ${band.cls}`}>{(probability * 100).toFixed(1)}<small>%</small></div>
            <div className="meter"><div className={`meter-fill ${band.cls}`} style={{ width: `${Math.min(100, Math.max(0, probability * 100))}%` }} /></div>
            <div className={`risk-pill ${band.cls}`}>{band.label}</div>
            <p className="result-copy">The model estimates the probability of default based on the supplied profile and its learned decision patterns.</p>
            <button className="details-toggle" onClick={() => setShowDetails(v => !v)}>{showDetails ? "Hide" : "Show"} derived indicators</button>
            {showDetails && <div className="derived">
              <div><span>Repayment / income</span><strong>{(numbers[6] / numbers[4] * 100).toFixed(1)}%</strong></div>
              <div><span>Loan / goods price</span><strong>{(numbers[5] / numbers[7]).toFixed(2)}×</strong></div>
              <div><span>Income / loan</span><strong>{(numbers[4] / numbers[5]).toFixed(2)}×</strong></div>
            </div>}
          </> : <div className="invalid"><strong>Check the entered values</strong><p>Enter valid non-negative numbers. External scores must be between 0 and 1; age must be at least 18; income, loan amount and goods price must be greater than zero.</p></div>}
          <div className="model-note"><strong>How to read this:</strong> Risk bands are demonstration thresholds: below 15% low, 15% to below 35% medium, and 35% or higher high. They are not lending policy cutoffs.</div>
        </section>
      </div>
      <footer>CreditGuard AI · XGBoost model demonstration <span>Not financial advice or a credit decision.</span></footer>
    </main>
  );
}
