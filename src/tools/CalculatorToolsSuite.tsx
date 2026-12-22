import React, { useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  INPUT_CLS,
  LABEL_CLS,
  SectionCard,
  StatTile,
} from '../components/ToolUiPrimitives';

const FormulaBox: React.FC<{ formula: string; example: string; note?: string }> = ({ formula, example, note }) => (
  <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
    <div className="p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      <div className="font-semibold text-slate-900 dark:text-white mb-1">Formula</div>
      <div className="font-mono text-slate-700 dark:text-slate-300">{formula}</div>
    </div>
    <div className="p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      <div className="font-semibold text-slate-900 dark:text-white mb-1">Worked Example</div>
      <div className="text-slate-700 dark:text-slate-300">{example}</div>
    </div>
    {note && <p className="md:col-span-2 text-xs text-slate-500 dark:text-slate-400">{note}</p>}
  </div>
);

const ResetBtn: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" onClick={onClick} className={BTN_SECONDARY}>
    <RotateCcw className="w-4 h-4" /><span>Reset</span>
  </button>
);

const num = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

/* ---------------- 1. PERCENTAGE CALCULATOR ---------------- */
const PercentageCalc: React.FC = () => {
  const [mode, setMode] = useState<'of' | 'is' | 'change'>('of');
  const [a, setA] = useState('15');
  const [b, setB] = useState('240');
  const na = num(a), nb = num(b);

  const result = useMemo(() => {
    if (isNaN(na) || isNaN(nb)) return { val: '—', text: 'Enter valid numbers.' };
    if (mode === 'of') {
      const r = (na / 100) * nb;
      return { val: r.toLocaleString(undefined, { maximumFractionDigits: 4 }), text: `${na}% of ${nb} equals ${r.toFixed(2)}.` };
    }
    if (mode === 'is') {
      if (nb === 0) return { val: '—', text: 'Base value cannot be zero.' };
      const r = (na / nb) * 100;
      return { val: `${r.toFixed(2)}%`, text: `${na} is ${r.toFixed(2)}% of ${nb}.` };
    }
    if (na === 0) return { val: '—', text: 'Starting value cannot be zero.' };
    const r = ((nb - na) / Math.abs(na)) * 100;
    return { val: `${r >= 0 ? '+' : ''}${r.toFixed(2)}%`, text: `Moving from ${na} to ${nb} is a ${Math.abs(r).toFixed(2)}% ${r >= 0 ? 'increase' : 'decrease'}.` };
  }, [mode, na, nb]);

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode('of')} className={mode === 'of' ? BTN_PRIMARY : BTN_SECONDARY}>What is X% of Y?</button>
        <button type="button" onClick={() => setMode('is')} className={mode === 'is' ? BTN_PRIMARY : BTN_SECONDARY}>X is what % of Y?</button>
        <button type="button" onClick={() => setMode('change')} className={mode === 'change' ? BTN_PRIMARY : BTN_SECONDARY}>% Change (X → Y)</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="pc-a" className={LABEL_CLS}>{mode === 'of' ? 'Percentage (X %)' : mode === 'is' ? 'Part (X)' : 'Original Value (X)'}</label><input id="pc-a" type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="pc-b" className={LABEL_CLS}>{mode === 'change' ? 'New Value (Y)' : 'Total / Base (Y)'}</label><input id="pc-b" type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <StatTile label="Result" value={result.val} highlight />
        <div className="p-3.5 bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-sm flex items-center">{result.text}</div>
      </div>
      <ResetBtn onClick={() => { setA('15'); setB('240'); }} />
      <FormulaBox formula="Result = (X ÷ 100) × Y  |  (X ÷ Y) × 100  |  ((Y − X) ÷ |X|) × 100" example="15% of 240 = (15 ÷ 100) × 240 = 36." />
    </SectionCard>
  );
};

/* ---------------- 2. AGE CALCULATOR ---------------- */
const AgeCalc: React.FC = () => {
  const [dob, setDob] = useState('1998-05-15');
  const [asOf, setAsOf] = useState(() => new Date().toISOString().slice(0, 10));

  const res = useMemo(() => {
    const start = new Date(dob + 'T00:00:00Z');
    const end = new Date(asOf + 'T00:00:00Z');
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return null;
    let years = end.getUTCFullYear() - start.getUTCFullYear();
    let months = end.getUTCMonth() - start.getUTCMonth();
    let days = end.getUTCDate() - start.getUTCDate();
    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0));
      days += prevMonth.getUTCDate();
    }
    if (months < 0) { years -= 1; months += 12; }
    const totalDays = Math.floor((end.getTime() - start.getTime()) / 86400000);
    return { years, months, days, totalDays, weeks: Math.floor(totalDays / 7) };
  }, [dob, asOf]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="age-dob" className={LABEL_CLS}>Date of Birth</label><input id="age-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="age-as" className={LABEL_CLS}>Calculate Age As Of</label><input id="age-as" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      {res ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="Years" value={res.years} highlight />
          <StatTile label="Months" value={res.months} />
          <StatTile label="Days" value={res.days} />
          <StatTile label="Total Days Lived" value={res.totalDays.toLocaleString()} sub={`${res.weeks.toLocaleString()} weeks`} />
        </div>
      ) : (
        <div className="text-sm text-red-600">Select valid dates where the birth date is on or before the target date.</div>
      )}
      <ResetBtn onClick={() => { setDob('1998-05-15'); setAsOf(new Date().toISOString().slice(0, 10)); }} />
      <FormulaBox formula="Exact UTC calendar difference borrowing actual days from the previous month." example="Born 2000-01-01 to 2026-01-01 = 26 years, 0 months, 0 days." />
    </SectionCard>
  );
};

/* ---------------- 3. DATE DIFFERENCE CALCULATOR ---------------- */
const DateDiffCalc: React.FC = () => {
  const [start, setStart] = useState('2026-01-01');
  const [end, setEnd] = useState('2026-12-31');

  const res = useMemo(() => {
    const d1 = new Date(start + 'T00:00:00Z');
    const d2 = new Date(end + 'T00:00:00Z');
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
    const min = d1 <= d2 ? d1 : d2;
    const max = d1 <= d2 ? d2 : d1;
    const days = Math.round((max.getTime() - min.getTime()) / 86400000);
    let weekdays = 0;
    const cur = new Date(min.getTime());
    if (days <= 3660) {
      while (cur < max) {
        const day = cur.getUTCDay();
        if (day !== 0 && day !== 6) weekdays++;
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
    }
    return { days, weeks: (days / 7).toFixed(1), months: (days / 30.4375).toFixed(1), weekdays: days <= 3660 ? weekdays : '—' };
  }, [start, end]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="dd-s" className={LABEL_CLS}>Start Date</label><input id="dd-s" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="dd-e" className={LABEL_CLS}>End Date</label><input id="dd-e" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      {res && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="Calendar Days" value={res.days.toLocaleString()} highlight />
          <StatTile label="Weeks" value={res.weeks} />
          <StatTile label="Approx. Months" value={res.months} />
          <StatTile label="Weekdays (Mon–Fri)" value={res.weekdays} />
        </div>
      )}
      <ResetBtn onClick={() => { setStart('2026-01-01'); setEnd('2026-12-31'); }} />
      <FormulaBox formula="Days = |End UTC Midnight − Start UTC Midnight| ÷ 86,400,000 ms" example="2026-01-01 to 2026-01-15 = 14 calendar days (10 weekdays)." />
    </SectionCard>
  );
};

/* ---------------- 4. TIME DURATION CALCULATOR ---------------- */
const TimeDurationCalc: React.FC = () => {
  const [start, setStart] = useState('09:15');
  const [end, setEnd] = useState('17:45');
  const [breakMin, setBreakMin] = useState('30');

  const res = useMemo(() => {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    if ([sh, sm, eh, em].some(isNaN)) return null;
    let total = eh * 60 + em - (sh * 60 + sm);
    if (total < 0) total += 1440; // overnight shift
    const net = Math.max(0, total - (Number(breakMin) || 0));
    return {
      gross: `${Math.floor(total / 60)}h ${total % 60}m`,
      net: `${Math.floor(net / 60)}h ${net % 60}m`,
      decimal: (net / 60).toFixed(2),
      mins: net,
    };
  }, [start, end, breakMin]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label htmlFor="td-s" className={LABEL_CLS}>Start Time</label><input id="td-s" type="time" value={start} onChange={(e) => setStart(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="td-e" className={LABEL_CLS}>End Time</label><input id="td-e" type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="td-b" className={LABEL_CLS}>Break (minutes)</label><input id="td-b" type="number" min={0} value={breakMin} onChange={(e) => setBreakMin(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      {res && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="Net Duration" value={res.net} highlight />
          <StatTile label="Decimal Hours" value={`${res.decimal} hrs`} />
          <StatTile label="Net Minutes" value={res.mins} />
          <StatTile label="Gross Elapsed" value={res.gross} />
        </div>
      )}
      <ResetBtn onClick={() => { setStart('09:15'); setEnd('17:45'); setBreakMin('30'); }} />
      <FormulaBox formula="If End < Start, add 1440 min (overnight); subtract break minutes." example="09:15 to 17:45 minus 30m break = 8h 0m (8.00 decimal hours)." />
    </SectionCard>
  );
};

/* ---------------- 5. AVERAGE CALCULATOR ---------------- */
const AverageCalc: React.FC = () => {
  const [raw, setRaw] = useState('12, 18, 22, 22, 30, 40');
  const res = useMemo(() => {
    const nums = raw.split(/[\s,;]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n));
    if (nums.length === 0) return null;
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    const freq: Record<number, number> = {};
    for (const n of nums) freq[n] = (freq[n] || 0) + 1;
    const maxF = Math.max(...Object.values(freq));
    const modes = maxF > 1 ? Object.entries(freq).filter(([, c]) => c === maxF).map(([k]) => k).join(', ') : 'None';
    return { count: nums.length, sum, mean, median, mode: modes, range: sorted[sorted.length - 1] - sorted[0], min: sorted[0], max: sorted[sorted.length - 1] };
  }, [raw]);

  return (
    <SectionCard className="space-y-4">
      <div><label htmlFor="avg-in" className={LABEL_CLS}>Numbers (comma, space, or newline separated)</label><input id="avg-in" value={raw} onChange={(e) => setRaw(e.target.value)} className={INPUT_CLS} /></div>
      {res ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatTile label="Mean" value={res.mean.toFixed(2)} highlight />
          <StatTile label="Median" value={res.median.toFixed(2)} />
          <StatTile label="Mode" value={res.mode} />
          <StatTile label="Sum" value={res.sum} />
          <StatTile label="Range" value={res.range} sub={`${res.min} to ${res.max}`} />
          <StatTile label="Count" value={res.count} />
        </div>
      ) : (
        <div className="text-sm text-red-600">Enter at least one valid number.</div>
      )}
      <ResetBtn onClick={() => setRaw('12, 18, 22, 22, 30, 40')} />
      <FormulaBox formula="Mean = Sum ÷ Count  |  Median = Middle sorted value" example="For 10, 20, 30 → Sum = 60, Mean = 20, Median = 20." />
    </SectionCard>
  );
};

/* ---------------- 6. RATIO CALCULATOR ---------------- */
const RatioCalc: React.FC = () => {
  const [a, setA] = useState('1920');
  const [b, setB] = useState('1080');
  const [targetC, setTargetC] = useState('1280');

  const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
  const na = num(a), nb = num(b), nc = num(targetC);
  const intA = Math.round(Math.abs(na)), intB = Math.round(Math.abs(nb));
  const g = intA > 0 && intB > 0 ? gcd(intA, intB) : 1;
  const solvedD = na > 0 && !isNaN(nc) ? ((nc * nb) / na).toFixed(2) : '—';

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label htmlFor="rat-a" className={LABEL_CLS}>Value A</label><input id="rat-a" type="number" value={a} onChange={(e) => setA(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="rat-b" className={LABEL_CLS}>Value B</label><input id="rat-b" type="number" value={b} onChange={(e) => setB(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="rat-c" className={LABEL_CLS}>Scale A to (C)</label><input id="rat-c" type="number" value={targetC} onChange={(e) => setTargetC(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <StatTile label="Simplified Ratio" value={na > 0 && nb > 0 ? `${intA / g} : ${intB / g}` : '—'} highlight />
        <StatTile label="Proportional Value (D)" value={solvedD} sub={`${targetC} : ${solvedD}`} />
      </div>
      <ResetBtn onClick={() => { setA('1920'); setB('1080'); setTargetC('1280'); }} />
      <FormulaBox formula="Simplified = (A ÷ GCD) : (B ÷ GCD)  |  D = (C × B) ÷ A" example="1920 : 1080 simplifies to 16 : 9; at width 1280, height = 720." />
    </SectionCard>
  );
};

/* ---------------- 7. DISCOUNT CALCULATOR ---------------- */
const DiscountCalc: React.FC = () => {
  const [price, setPrice] = useState('120');
  const [disc1, setDisc1] = useState('25');
  const [disc2, setDisc2] = useState('10');
  const p = Math.max(0, num(price) || 0);
  const d1 = Math.max(0, Math.min(100, num(disc1) || 0));
  const d2 = Math.max(0, Math.min(100, num(disc2) || 0));
  const after1 = p * (1 - d1 / 100);
  const finalPrice = after1 * (1 - d2 / 100);
  const saved = p - finalPrice;
  const effPct = p > 0 ? (saved / p) * 100 : 0;

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label htmlFor="dc-p" className={LABEL_CLS}>Original Price</label><input id="dc-p" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="dc-1" className={LABEL_CLS}>Primary Discount (%)</label><input id="dc-1" type="number" min={0} max={100} value={disc1} onChange={(e) => setDisc1(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="dc-2" className={LABEL_CLS}>Extra Stacked Discount (%)</label><input id="dc-2" type="number" min={0} max={100} value={disc2} onChange={(e) => setDisc2(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="Final Price" value={finalPrice.toFixed(2)} highlight />
        <StatTile label="Total Savings" value={saved.toFixed(2)} />
        <StatTile label="Effective Discount" value={`${effPct.toFixed(2)}%`} />
      </div>
      <ResetBtn onClick={() => { setPrice('120'); setDisc1('25'); setDisc2('10'); }} />
      <FormulaBox formula="Final = Price × (1 − d1/100) × (1 − d2/100)" example="$120 with 25% off then 10% off = $90 × 0.90 = $81 (32.5% total off)." />
    </SectionCard>
  );
};

/* ---------------- 8. SALES TAX CALCULATOR ---------------- */
const SalesTaxCalc: React.FC = () => {
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState('8.25');
  const [reverse, setReverse] = useState(false);

  const a = Math.max(0, num(amount) || 0);
  const r = Math.max(0, num(rate) || 0) / 100;
  const preTax = reverse ? a / (1 + r) : a;
  const tax = reverse ? a - preTax : a * r;
  const total = reverse ? a : a + tax;

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setReverse(false)} className={!reverse ? BTN_PRIMARY : BTN_SECONDARY}>Add Tax (Pre-Tax → Total)</button>
        <button type="button" onClick={() => setReverse(true)} className={reverse ? BTN_PRIMARY : BTN_SECONDARY}>Remove Tax (Total → Pre-Tax)</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="st-a" className={LABEL_CLS}>{reverse ? 'Tax-Inclusive Total' : 'Pre-Tax Price'}</label><input id="st-a" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="st-r" className={LABEL_CLS}>Tax Rate (%)</label><input id="st-r" type="number" min={0} step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="Pre-Tax Subtotal" value={preTax.toFixed(2)} />
        <StatTile label="Tax Amount" value={tax.toFixed(2)} />
        <StatTile label="Grand Total" value={total.toFixed(2)} highlight />
      </div>
      <ResetBtn onClick={() => { setAmount('100'); setRate('8.25'); setReverse(false); }} />
      <FormulaBox formula="Forward: Total = Price × (1 + r)  |  Reverse: Pre-Tax = Total ÷ (1 + r)" example="$100 + 8.25% tax = $8.25 tax, $108.25 total." />
    </SectionCard>
  );
};

/* ---------------- 9. PROFIT MARGIN CALCULATOR ---------------- */
const ProfitMarginCalc: React.FC = () => {
  const [cost, setCost] = useState('60');
  const [revenue, setRevenue] = useState('100');
  const c = Math.max(0, num(cost) || 0);
  const rev = Math.max(0, num(revenue) || 0);
  const profit = rev - c;
  const margin = rev > 0 ? (profit / rev) * 100 : 0;
  const markup = c > 0 ? (profit / c) * 100 : 0;

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="pm-c" className={LABEL_CLS}>Cost</label><input id="pm-c" type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="pm-r" className={LABEL_CLS}>Selling Price (Revenue)</label><input id="pm-r" type="number" min={0} value={revenue} onChange={(e) => setRevenue(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="Gross Profit" value={profit.toFixed(2)} />
        <StatTile label="Profit Margin" value={`${margin.toFixed(2)}%`} highlight sub="Profit ÷ Revenue" />
        <StatTile label="Markup" value={`${markup.toFixed(2)}%`} sub="Profit ÷ Cost" />
      </div>
      <ResetBtn onClick={() => { setCost('60'); setRevenue('100'); }} />
      <FormulaBox formula="Margin = ((Revenue − Cost) ÷ Revenue) × 100  |  Markup = ((Revenue − Cost) ÷ Cost) × 100" example="Cost $60, Price $100 → Profit $40, Margin 40%, Markup 66.67%." />
    </SectionCard>
  );
};

/* ---------------- 10. BMI CALCULATOR ---------------- */
const BmiCalc: React.FC = () => {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [kg, setKg] = useState('70');
  const [cm, setCm] = useState('175');
  const [lb, setLb] = useState('154');
  const [ft, setFt] = useState('5');
  const [inch, setInch] = useState('9');

  const bmi = useMemo(() => {
    if (unit === 'metric') {
      const m = (num(cm) || 0) / 100;
      const w = num(kg) || 0;
      return m > 0 && w > 0 ? w / (m * m) : null;
    }
    const inches = (num(ft) || 0) * 12 + (num(inch) || 0);
    const w = num(lb) || 0;
    return inches > 0 && w > 0 ? (w / (inches * inches)) * 703 : null;
  }, [unit, kg, cm, lb, ft, inch]);

  const category = bmi === null ? '—' : bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal range' : bmi < 30 ? 'Overweight' : 'Obese range';

  return (
    <SectionCard className="space-y-4">
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <strong>Informational Estimate Only:</strong> BMI is a general population screening ratio, <strong>not a medical diagnosis</strong>. It does not distinguish muscle mass, bone density, age, sex, or pregnancy. Speak with a qualified healthcare provider for personal medical advice.
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setUnit('metric')} className={unit === 'metric' ? BTN_PRIMARY : BTN_SECONDARY}>Metric (kg, cm)</button>
        <button type="button" onClick={() => setUnit('imperial')} className={unit === 'imperial' ? BTN_PRIMARY : BTN_SECONDARY}>Imperial (lb, ft/in)</button>
      </div>
      {unit === 'metric' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="bmi-kg" className={LABEL_CLS}>Weight (kg)</label><input id="bmi-kg" type="number" min={1} value={kg} onChange={(e) => setKg(e.target.value)} className={INPUT_CLS} /></div>
          <div><label htmlFor="bmi-cm" className={LABEL_CLS}>Height (cm)</label><input id="bmi-cm" type="number" min={30} value={cm} onChange={(e) => setCm(e.target.value)} className={INPUT_CLS} /></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label htmlFor="bmi-lb" className={LABEL_CLS}>Weight (lb)</label><input id="bmi-lb" type="number" min={1} value={lb} onChange={(e) => setLb(e.target.value)} className={INPUT_CLS} /></div>
          <div><label htmlFor="bmi-ft" className={LABEL_CLS}>Height (ft)</label><input id="bmi-ft" type="number" min={1} value={ft} onChange={(e) => setFt(e.target.value)} className={INPUT_CLS} /></div>
          <div><label htmlFor="bmi-in" className={LABEL_CLS}>Inches (in)</label><input id="bmi-in" type="number" min={0} max={11} value={inch} onChange={(e) => setInch(e.target.value)} className={INPUT_CLS} /></div>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <StatTile label="Estimated BMI" value={bmi !== null ? bmi.toFixed(1) : '—'} highlight />
        <StatTile label="WHO Adult Reference Band" value={category} />
      </div>
      <ResetBtn onClick={() => { setKg('70'); setCm('175'); setLb('154'); setFt('5'); setInch('9'); }} />
      <FormulaBox formula="Metric: kg ÷ m²  |  Imperial: (lb ÷ in²) × 703" example="70 kg ÷ (1.75 m)² = 70 ÷ 3.0625 ≈ 22.9." />
    </SectionCard>
  );
};

/* ---------------- 11–17. LINEAR UNIT CONVERTER ---------------- */
interface UnitConfig {
  title: string;
  units: { id: string; label: string; factor: number }[];
  defaultFrom: string;
  defaultTo: string;
  formula: string;
  example: string;
}

const UNIT_CONFIGS: Record<string, UnitConfig> = {
  'length-converter': {
    title: 'Length',
    units: [
      { id: 'mm', label: 'Millimeters (mm)', factor: 0.001 },
      { id: 'cm', label: 'Centimeters (cm)', factor: 0.01 },
      { id: 'm', label: 'Meters (m)', factor: 1 },
      { id: 'km', label: 'Kilometers (km)', factor: 1000 },
      { id: 'in', label: 'Inches (in)', factor: 0.0254 },
      { id: 'ft', label: 'Feet (ft)', factor: 0.3048 },
      { id: 'yd', label: 'Yards (yd)', factor: 0.9144 },
      { id: 'mi', label: 'Miles (mi)', factor: 1609.344 },
    ],
    defaultFrom: 'm', defaultTo: 'ft',
    formula: 'Base unit = meters. Output = (Input × fromFactor) ÷ toFactor',
    example: '10 meters × 3.28084 ≈ 32.8084 feet.',
  },
  'weight-converter': {
    title: 'Weight',
    units: [
      { id: 'mg', label: 'Milligrams (mg)', factor: 0.000001 },
      { id: 'g', label: 'Grams (g)', factor: 0.001 },
      { id: 'kg', label: 'Kilograms (kg)', factor: 1 },
      { id: 't', label: 'Metric Tons (t)', factor: 1000 },
      { id: 'oz', label: 'Ounces (oz)', factor: 0.028349523125 },
      { id: 'lb', label: 'Pounds (lb)', factor: 0.45359237 },
    ],
    defaultFrom: 'kg', defaultTo: 'lb',
    formula: 'Base unit = kilograms. Output = (Input × fromFactor) ÷ toFactor',
    example: '5 kg ÷ 0.45359237 ≈ 11.0231 lb.',
  },
  'data-storage-converter': {
    title: 'Data Storage',
    units: [
      { id: 'B', label: 'Bytes (B)', factor: 1 },
      { id: 'KB', label: 'Kilobytes (KB, 1000)', factor: 1e3 },
      { id: 'MB', label: 'Megabytes (MB, 1000²)', factor: 1e6 },
      { id: 'GB', label: 'Gigabytes (GB, 1000³)', factor: 1e9 },
      { id: 'TB', label: 'Terabytes (TB, 1000⁴)', factor: 1e12 },
      { id: 'KiB', label: 'Kibibytes (KiB, 1024)', factor: 1024 },
      { id: 'MiB', label: 'Mebibytes (MiB, 1024²)', factor: 1024 ** 2 },
      { id: 'GiB', label: 'Gibibytes (GiB, 1024³)', factor: 1024 ** 3 },
      { id: 'TiB', label: 'Tebibytes (TiB, 1024⁴)', factor: 1024 ** 4 },
    ],
    defaultFrom: 'GB', defaultTo: 'GiB',
    formula: 'SI uses powers of 1000; IEC binary units (KiB/MiB/GiB) use powers of 1024.',
    example: '1000 GB (SI) ≈ 931.32 GiB (binary).',
  },
  'speed-converter': {
    title: 'Speed',
    units: [
      { id: 'mps', label: 'Meters/sec (m/s)', factor: 1 },
      { id: 'kmh', label: 'Kilometers/hr (km/h)', factor: 1 / 3.6 },
      { id: 'mph', label: 'Miles/hr (mph)', factor: 0.44704 },
      { id: 'kn', label: 'Knots (kn)', factor: 0.514444 },
    ],
    defaultFrom: 'kmh', defaultTo: 'mph',
    formula: 'Base unit = m/s. Output = (Input × fromFactor) ÷ toFactor',
    example: '100 km/h ≈ 62.1371 mph.',
  },
  'area-converter': {
    title: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meters (m²)', factor: 1 },
      { id: 'sqkm', label: 'Square Kilometers (km²)', factor: 1e6 },
      { id: 'sqft', label: 'Square Feet (ft²)', factor: 0.09290304 },
      { id: 'ha', label: 'Hectares (ha)', factor: 10000 },
      { id: 'ac', label: 'Acres (ac)', factor: 4046.8564224 },
    ],
    defaultFrom: 'sqm', defaultTo: 'sqft',
    formula: 'Base unit = square meters (m²).',
    example: '100 m² ≈ 1,076.39 ft².',
  },
  'volume-converter': {
    title: 'Volume',
    units: [
      { id: 'ml', label: 'Milliliters (mL)', factor: 0.001 },
      { id: 'l', label: 'Liters (L)', factor: 1 },
      { id: 'm3', label: 'Cubic Meters (m³)', factor: 1000 },
      { id: 'tsp', label: 'US Teaspoons (tsp)', factor: 0.00492892 },
      { id: 'tbsp', label: 'US Tablespoons (tbsp)', factor: 0.0147868 },
      { id: 'cup', label: 'US Cups', factor: 0.236588 },
      { id: 'gal', label: 'US Gallons', factor: 3.785411784 },
    ],
    defaultFrom: 'l', defaultTo: 'gal',
    formula: 'Base unit = liters (L). US liquid measures used.',
    example: '10 L ≈ 2.6417 US gallons.',
  },
};

const LinearUnitConverter: React.FC<{ toolId: string }> = ({ toolId }) => {
  const cfg = UNIT_CONFIGS[toolId];
  const [val, setVal] = useState('1');
  const [from, setFrom] = useState(cfg.defaultFrom);
  const [to, setTo] = useState(cfg.defaultTo);

  const output = useMemo(() => {
    const n = num(val);
    if (isNaN(n)) return NaN;
    const f1 = cfg.units.find((u) => u.id === from)?.factor ?? 1;
    const f2 = cfg.units.find((u) => u.id === to)?.factor ?? 1;
    return (n * f1) / f2;
  }, [val, from, to, cfg]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label htmlFor="uc-val" className={LABEL_CLS}>Value</label><input id="uc-val" type="number" value={val} onChange={(e) => setVal(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="uc-from" className={LABEL_CLS}>From</label><select id="uc-from" value={from} onChange={(e) => setFrom(e.target.value)} className={INPUT_CLS}>{cfg.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</select></div>
        <div><label htmlFor="uc-to" className={LABEL_CLS}>To</label><select id="uc-to" value={to} onChange={(e) => setTo(e.target.value)} className={INPUT_CLS}>{cfg.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</select></div>
      </div>
      <StatTile label="Converted Result" value={isNaN(output) ? '—' : `${output.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${to}`} highlight />
      <ResetBtn onClick={() => { setVal('1'); setFrom(cfg.defaultFrom); setTo(cfg.defaultTo); }} />
      <FormulaBox formula={cfg.formula} example={cfg.example} />
    </SectionCard>
  );
};

/* ---------------- 13. TEMPERATURE CONVERTER ---------------- */
const TempConverter: React.FC = () => {
  const [val, setVal] = useState('25');
  const [from, setFrom] = useState<'C' | 'F' | 'K'>('C');
  const n = num(val);
  const c = isNaN(n) ? NaN : from === 'C' ? n : from === 'F' ? ((n - 32) * 5) / 9 : n - 273.15;
  const belowAbsZero = !isNaN(c) && c < -273.15;

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="tp-v" className={LABEL_CLS}>Temperature Value</label><input id="tp-v" type="number" value={val} onChange={(e) => setVal(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="tp-u" className={LABEL_CLS}>Input Unit</label><select id="tp-u" value={from} onChange={(e) => setFrom(e.target.value as 'C' | 'F' | 'K')} className={INPUT_CLS}><option value="C">Celsius (°C)</option><option value="F">Fahrenheit (°F)</option><option value="K">Kelvin (K)</option></select></div>
      </div>
      {belowAbsZero && <div className="text-sm text-amber-700 dark:text-amber-400">Note: This value is below absolute zero (−273.15 °C / 0 K).</div>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="Celsius (°C)" value={isNaN(c) ? '—' : `${c.toFixed(2)} °C`} highlight={from !== 'C'} />
        <StatTile label="Fahrenheit (°F)" value={isNaN(c) ? '—' : `${((c * 9) / 5 + 32).toFixed(2)} °F`} />
        <StatTile label="Kelvin (K)" value={isNaN(c) ? '—' : `${(c + 273.15).toFixed(2)} K`} />
      </div>
      <ResetBtn onClick={() => { setVal('25'); setFrom('C'); }} />
      <FormulaBox formula="°F = (°C × 9/5) + 32  |  K = °C + 273.15" example="25 °C = 77 °F = 298.15 K." />
    </SectionCard>
  );
};

/* ---------------- 18. TIME ZONE CONVERTER ---------------- */
const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

const TimeZoneConverter: React.FC = () => {
  const [dateTime, setDateTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [targetTz, setTargetTz] = useState('America/New_York');

  const parsedDate = useMemo(() => {
    const normalized = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dateTime)
      ? `${dateTime}:00Z`
      : dateTime.endsWith('Z')
      ? dateTime
      : `${dateTime}Z`;
    return new Date(normalized);
  }, [dateTime]);
  const formatTz = (tz: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(parsedDate);
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label htmlFor="tz-dt" className={LABEL_CLS}>Source Date &amp; Time (UTC)</label><input id="tz-dt" type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="tz-t" className={LABEL_CLS}>Target IANA Time Zone</label><select id="tz-t" value={targetTz} onChange={(e) => setTargetTz(e.target.value)} className={INPUT_CLS}>{TIMEZONES.map((z) => <option key={z} value={z}>{z}</option>)}</select></div>
      </div>
      <StatTile label={`Converted Time (${targetTz})`} value={!isNaN(parsedDate.getTime()) ? formatTz(targetTz) : '—'} highlight />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {TIMEZONES.slice(0, 6).map((tz) => (
          <div key={tz} className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
            <div className="font-semibold text-slate-600 dark:text-slate-400">{tz.replace('_', ' ')}</div>
            <div className="mt-0.5 font-mono-tabular text-slate-900 dark:text-slate-100">{!isNaN(parsedDate.getTime()) ? formatTz(tz) : '—'}</div>
          </div>
        ))}
      </div>
      <ResetBtn onClick={() => { setDateTime(new Date().toISOString().slice(0, 16)); setTargetTz('America/New_York'); }} />
      <FormulaBox formula="Uses your browser's Intl.DateTimeFormat IANA time zone database (DST-aware)." example="12:00 UTC in summer converts to 08:00 EDT (America/New_York) and 13:00 BST (Europe/London)." />
    </SectionCard>
  );
};

export const CalculatorToolsSuite: React.FC<{ toolId: string }> = ({ toolId }) => {
  switch (toolId) {
    case 'percentage-calculator': return <PercentageCalc />;
    case 'age-calculator': return <AgeCalc />;
    case 'date-difference-calculator': return <DateDiffCalc />;
    case 'time-duration-calculator': return <TimeDurationCalc />;
    case 'average-calculator': return <AverageCalc />;
    case 'ratio-calculator': return <RatioCalc />;
    case 'discount-calculator': return <DiscountCalc />;
    case 'sales-tax-calculator': return <SalesTaxCalc />;
    case 'profit-margin-calculator': return <ProfitMarginCalc />;
    case 'bmi-calculator': return <BmiCalc />;
    case 'temperature-converter': return <TempConverter />;
    case 'time-zone-converter': return <TimeZoneConverter />;
    case 'length-converter':
    case 'weight-converter':
    case 'data-storage-converter':
    case 'speed-converter':
    case 'area-converter':
    case 'volume-converter':
      return <LinearUnitConverter toolId={toolId} />;
    default:
      return <PercentageCalc />;
  }
};

export default CalculatorToolsSuite;
