import React, { useState } from 'react';
import { ArrowRight, Mail, ShieldAlert, ShieldCheck, Sliders } from 'lucide-react';

interface Props {
  onInteract: () => void;
}

export const IntroMLSimulator: React.FC<Props> = ({ onInteract }) => {
  const [paradigm, setParadigm] = useState<'traditional' | 'ml'>('ml');
  const [celsius, setCelsius] = useState(25);

  // E-T-P Simulator state
  const [experienceEmails, setExperienceEmails] = useState(2000);
  const [testEmail, setTestEmail] = useState<'spam' | 'ham'>('spam');

  // Dataset Split state
  const [totalRows, setTotalRows] = useState(1000);
  const [trainPct, setTrainPct] = useState(70);
  const [valPct, setValPct] = useState(15);

  const testPct = Math.max(0, 100 - trainPct - valPct);
  const trainCount = Math.round((totalRows * trainPct) / 100);
  const valCount = Math.round((totalRows * valPct) / 100);
  const testCount = Math.max(0, totalRows - trainCount - valCount);

  // Deterministic learning curve for E -> P
  const performanceP = Math.min(
    97.5,
    54 + 43.5 * (1 - Math.exp(-experienceEmails / 1800))
  );
  const spamConfidence =
    testEmail === 'spam'
      ? Math.min(99, Math.round(52 + (performanceP - 54) * 1.05))
      : Math.max(2, Math.round(45 - (performanceP - 54) * 0.95));

  return (
    <div className="space-y-6">
      {/* 1. Traditional Programming vs ML */}
      <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              1. Traditional Programming vs Machine Learning Flow
            </h4>
            <p className="text-xs text-slate-500">
              Toggle modes to see how Data, Rules, and Answers flip places.
            </p>
          </div>
          <div className="flex rounded-xl bg-white p-1 border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => {
                setParadigm('traditional');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                paradigm === 'traditional'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600'
              }`}
            >
              Traditional Programming
            </button>
            <button
              onClick={() => {
                setParadigm('ml');
                onInteract();
              }}
              className={`px-3 py-1.5 rounded-lg ${
                paradigm === 'ml'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600'
              }`}
            >
              Machine Learning
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-2">
          <div className="bg-white border border-slate-200 rounded-xl p-3 text-center w-full sm:w-48">
            <p className="text-[11px] font-bold uppercase text-slate-400">Input 1</p>
            <p className="text-sm font-bold text-slate-800">Data</p>
            <p className="text-xs text-slate-500">
              {paradigm === 'traditional'
                ? `Celsius = ${celsius}°C`
                : '10,000 Email Texts'}
            </p>
          </div>

          <span className="font-bold text-slate-400">+</span>

          <div
            className={`border rounded-xl p-3 text-center w-full sm:w-52 ${
              paradigm === 'traditional'
                ? 'bg-amber-50 border-amber-200'
                : 'bg-emerald-50 border-emerald-200'
            }`}
          >
            <p className="text-[11px] font-bold uppercase text-slate-500">Input 2</p>
            <p className="text-sm font-bold text-slate-900">
              {paradigm === 'traditional' ? 'Explicit Rules (Human)' : 'Answers (Labels)'}
            </p>
            <p className="text-xs text-slate-600 math-formula">
              {paradigm === 'traditional' ? 'F = C × 1.8 + 32' : 'Spam / Not Spam'}
            </p>
          </div>

          <ArrowRight className="h-5 w-5 text-blue-600 shrink-0 rotate-90 sm:rotate-0" />

          <div className="bg-blue-600 text-white rounded-xl p-3 text-center w-full sm:w-52 shadow-sm">
            <p className="text-[11px] font-bold uppercase text-blue-100">Output</p>
            <p className="text-sm font-bold">
              {paradigm === 'traditional' ? 'Answers' : 'Rules (ML Model)'}
            </p>
            <p className="text-xs text-blue-100 math-formula">
              {paradigm === 'traditional'
                ? `${(celsius * 1.8 + 32).toFixed(1)}°F`
                : 'Learned Pattern Weights'}
            </p>
          </div>
        </div>

        {paradigm === 'traditional' && (
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-700 shrink-0">
              Celsius Input: {celsius}°C
            </span>
            <input
              type="range"
              min={-20}
              max={50}
              value={celsius}
              onChange={(e) => {
                setCelsius(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-slate-800"
            />
          </div>
        )}
      </div>

      {/* 2. Tom Mitchell E-T-P Simulator */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            2. Tom Mitchell (E, T, P) Spam Filter Simulator
          </h4>
          <p className="text-xs text-slate-500">
            Increase Experience (E) to observe how Performance (P) on Task (T) improves.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-[11px] font-bold uppercase text-blue-700">Task (T)</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
              Classify incoming emails as Spam or Not Spam
            </p>
          </div>
          <div className="p-3 rounded-xl bg-violet-50 border border-violet-100">
            <p className="text-[11px] font-bold uppercase text-violet-700">
              Experience (E): {experienceEmails.toLocaleString()} emails
            </p>
            <input
              type="range"
              min={100}
              max={10000}
              step={100}
              value={experienceEmails}
              onChange={(e) => {
                setExperienceEmails(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-violet-600 mt-2"
            />
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-[11px] font-bold uppercase text-emerald-700">
              Performance (P)
            </p>
            <p className="text-2xl font-bold text-emerald-700 math-formula">
              {performanceP.toFixed(1)}%
            </p>
            <p className="text-[11px] text-slate-600">Accuracy on unseen emails</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2 text-xs">
            <Mail className="h-4 w-4 text-slate-500" />
            <span className="font-semibold">Sample Test Email:</span>
            <button
              onClick={() => {
                setTestEmail('spam');
                onInteract();
              }}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                testEmail === 'spam'
                  ? 'bg-rose-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              "WIN FREE CASH NOW!"
            </button>
            <button
              onClick={() => {
                setTestEmail('ham');
                onInteract();
              }}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                testEmail === 'ham'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              "Lab report due Friday"
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold">
            {spamConfidence >= 50 ? (
              <ShieldAlert className="h-4 w-4 text-rose-600" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            )}
            <span>
              Model P(Spam) = {spamConfidence}% →{' '}
              {spamConfidence >= 50 ? 'Flagged Spam' : 'Marked Safe'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Dataset Split Simulator */}
      <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-cyan-600" />
              3. Dataset Split Simulator (Train / Validation / Test)
            </h4>
            <p className="text-xs text-slate-500">
              Adjust split ratios and watch sample counts update. Keep Test unseen!
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <label className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex justify-between font-semibold mb-1">
              <span>Total Samples</span>
              <span className="math-formula">{totalRows}</span>
            </div>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={totalRows}
              onChange={(e) => {
                setTotalRows(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-slate-700"
            />
          </label>

          <label className="p-2.5 rounded-lg bg-blue-50 border border-blue-200">
            <div className="flex justify-between font-semibold text-blue-900 mb-1">
              <span>Training % (Target 70–80%)</span>
              <span className="math-formula">{trainPct}%</span>
            </div>
            <input
              type="range"
              min={40}
              max={90}
              step={5}
              value={trainPct}
              onChange={(e) => {
                const nextTrain = Number(e.target.value);
                setTrainPct(nextTrain);
                if (nextTrain + valPct > 95) {
                  setValPct(Math.max(5, 95 - nextTrain));
                }
                onInteract();
              }}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="p-2.5 rounded-lg bg-violet-50 border border-violet-200">
            <div className="flex justify-between font-semibold text-violet-900 mb-1">
              <span>Validation % (Target 10–15%)</span>
              <span className="math-formula">{valPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, 100 - trainPct)}
              step={5}
              value={valPct}
              onChange={(e) => {
                setValPct(Number(e.target.value));
                onInteract();
              }}
              className="w-full accent-violet-600"
            />
          </label>
        </div>

        {/* Visual Split Bar */}
        <div className="h-8 rounded-xl overflow-hidden flex text-[11px] font-bold text-white border border-slate-200">
          <div
            style={{ width: `${trainPct}%` }}
            className="bg-blue-600 flex items-center justify-center transition-all"
          >
            Train ({trainCount})
          </div>
          {valPct > 0 && (
            <div
              style={{ width: `${valPct}%` }}
              className="bg-violet-600 flex items-center justify-center transition-all"
            >
              Val ({valCount})
            </div>
          )}
          {testPct > 0 && (
            <div
              style={{ width: `${testPct}%` }}
              className="bg-cyan-600 flex items-center justify-center transition-all"
            >
              Test ({testCount})
            </div>
          )}
        </div>

        <p className="text-xs text-slate-600">
          {testPct === 0
            ? 'Warning: 0% Test Set means you have NO unseen final exam to verify generalization!'
            : `Study material: ${trainCount} rows | Hyperparameter tuning: ${valCount} rows | Unseen final exam: ${testCount} rows (${testPct}%).`}
        </p>
      </div>
    </div>
  );
};
