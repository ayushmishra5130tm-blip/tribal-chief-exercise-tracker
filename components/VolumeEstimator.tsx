'use client';
import React, { useState, useMemo } from 'react';
import { RotateCcw, Plus, Trash2, ChevronDown, TrendingUp, Shield, Dumbbell } from 'lucide-react';
import stimulusMapping from '@/data/stimulus-mapping.json';

interface WorkoutRow {
  id: number;
  exerciseKey: string;
  exerciseName: string;
  muscle: string;
  weight: number;
  reps: number;
  sets: number;
}

const defaultRows: WorkoutRow[] = [
  { id: 1, exerciseKey: 'squeeze-floor-db-press', exerciseName: 'Squeeze Floor DB Press', muscle: 'Chest', weight: 20, reps: 12, sets: 4 },
  { id: 2, exerciseKey: 'seated-db-arnold-press', exerciseName: 'Arnold Press', muscle: 'Shoulders', weight: 20, reps: 12, sets: 4 },
  { id: 3, exerciseKey: 'water-can-wrist-curls', exerciseName: 'Wrist Curls', muscle: 'Forearms', weight: 10, reps: 25, sets: 4 },
  { id: 4, exerciseKey: 'towel-db-neck-extension', exerciseName: 'Neck Extension', muscle: 'Neck', weight: 5, reps: 20, sets: 3 },
];

const muscleColors: Record<string, string> = {
  Chest: '#f87171', Shoulders: '#fbbf24', Back: '#60a5fa', Lats: '#60a5fa',
  Quads: '#34d399', Glutes: '#a78bfa', Hamstrings: '#f472b6', Biceps: '#fb923c',
  Triceps: '#c084fc', Forearms: '#4ade80', Core: '#facc15', Calves: '#2dd4bf',
  Neck: '#818cf8', Traps: '#38bdf8', 'Rear Delts': '#e879f9', Adductors: '#fb7185',
  Serratus: '#6ee7b7', 'Hip Flexors': '#fca5a5', Jaw: '#d4d4d8',
};

export default function VolumeEstimator() {
  const [rows, setRows] = useState<WorkoutRow[]>(defaultRows);
  const [volumeMultiplier, setVolumeMultiplier] = useState(1);
  const [nextId, setNextId] = useState(5);

  const exerciseOptions = useMemo(() => {
    return Object.entries(stimulusMapping as Record<string, any>).map(([key, val]) => ({
      key,
      name: key.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      primary: val.primary_muscle,
    }));
  }, []);

  const rowsWithTonnage = useMemo(() => {
    return rows.map(r => ({
      ...r,
      tonnage: r.sets * r.reps * r.weight * volumeMultiplier,
      effectiveSets: r.sets * volumeMultiplier,
    }));
  }, [rows, volumeMultiplier]);

  const totalTonnage = useMemo(() => rowsWithTonnage.reduce((s, r) => s + r.tonnage, 0), [rowsWithTonnage]);

  const muscleStimulus = useMemo(() => {
    const scores: Record<string, number> = {};
    const mapping = stimulusMapping as Record<string, any>;
    rowsWithTonnage.forEach(row => {
      const map = mapping[row.exerciseKey];
      if (!map) return;
      const ratios = map.stimulus_ratios as Record<string, number>;
      Object.entries(ratios).forEach(([muscle, ratio]) => {
        scores[muscle] = (scores[muscle] || 0) + row.effectiveSets * ratio;
      });
    });
    const maxSets = 20;
    return Object.entries(scores)
      .map(([muscle, sets]) => ({
        muscle,
        sets: Math.round(sets * 10) / 10,
        percent: Math.min(100, Math.round((sets / maxSets) * 100)),
        color: muscleColors[muscle] || '#a1a1aa',
        status: sets >= 20 ? 'HIGH VOLUME' : sets >= 10 ? 'GROWTH ZONE' : 'MAINTENANCE',
      }))
      .sort((a, b) => b.percent - a.percent);
  }, [rowsWithTonnage]);

  const recoveryCost = useMemo(() => {
    const mapping = stimulusMapping as Record<string, any>;
    let totalWeight = 0;
    let weightedCost = 0;
    rowsWithTonnage.forEach(row => {
      const map = mapping[row.exerciseKey];
      if (!map) return;
      weightedCost += map.recovery_coefficient * row.effectiveSets;
      totalWeight += row.effectiveSets;
    });
    return totalWeight > 0 ? Math.round((weightedCost / totalWeight) * 100) : 0;
  }, [rowsWithTonnage]);

  const updateRow = (id: number, field: keyof WorkoutRow, value: any) => {
    setRows(prev => prev.map(r => {
      if (r.id !== id) return r;
      if (field === 'exerciseKey') {
        const mapping = stimulusMapping as Record<string, any>;
        const map = mapping[value];
        return {
          ...r, exerciseKey: value,
          exerciseName: value.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          muscle: map?.primary_muscle || 'Unknown',
        };
      }
      return { ...r, [field]: value };
    }));
  };

  const addRow = () => {
    const firstKey = Object.keys(stimulusMapping)[0];
    const mapping = stimulusMapping as Record<string, any>;
    setRows(prev => [...prev, {
      id: nextId, exerciseKey: firstKey,
      exerciseName: firstKey.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      muscle: mapping[firstKey]?.primary_muscle || 'Unknown',
      weight: 10, reps: 12, sets: 3,
    }]);
    setNextId(n => n + 1);
  };

  const removeRow = (id: number) => setRows(prev => prev.filter(r => r.id !== id));
  const resetAll = () => { setRows(defaultRows); setVolumeMultiplier(1); };

  // Max bar value for graph scaling
  const maxPercent = Math.max(...muscleStimulus.map(m => m.percent), 1);

  return (
    <div className="w-full max-w-5xl mx-auto" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fafafa', letterSpacing: '-0.02em' }}>Volume & Adaptation</h2>
          <p style={{ fontSize: '0.65rem', color: '#52525b', fontFamily: 'monospace', marginTop: '2px', letterSpacing: '0.15em' }}>UNIFIED SHEET × MUSCLE STIMULUS ENGINE</p>
        </div>
        <button onClick={resetAll} style={{ padding: '0.75rem', borderRadius: '0.75rem', background: '#18181b', border: '1px solid #27272a', color: '#71717a', cursor: 'pointer', transition: 'all 0.2s' }} title="Reset All">
          <RotateCcw size={18} />
        </button>
      </div>

      {/* ── EXERCISE CARDS ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {rowsWithTonnage.map((row) => (
          <div key={row.id} style={{ background: 'rgba(24,24,27,0.6)', border: '1px solid rgba(39,39,42,0.8)', borderRadius: '1rem', padding: '1.25rem', transition: 'all 0.2s' }}>
            {/* Top row: Exercise + Muscle + Delete */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', gap: '0.75rem' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
                <select
                  value={row.exerciseKey}
                  onChange={(e) => updateRow(row.id, 'exerciseKey', e.target.value)}
                  style={{ width: '100%', background: 'rgba(39,39,42,0.5)', border: '1px solid rgba(63,63,70,0.5)', borderRadius: '0.625rem', padding: '0.625rem 2rem 0.625rem 0.75rem', fontSize: '0.875rem', fontWeight: 600, color: '#e4e4e7', appearance: 'none' as any, cursor: 'pointer', outline: 'none' }}
                >
                  {exerciseOptions.map(opt => (
                    <option key={opt.key} value={opt.key} style={{ background: '#18181b', color: '#e4e4e7' }}>{opt.name}</option>
                  ))}
                </select>
                <ChevronDown size={14} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#52525b', pointerEvents: 'none' }} />
              </div>
              <span style={{ padding: '0.375rem 0.75rem', borderRadius: '0.5rem', fontSize: '0.65rem', fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.1em', whiteSpace: 'nowrap', backgroundColor: `${muscleColors[row.muscle] || '#a1a1aa'}18`, color: muscleColors[row.muscle] || '#a1a1aa', border: `1px solid ${muscleColors[row.muscle] || '#a1a1aa'}35` }}>
                {row.muscle}
              </span>
              <button onClick={() => removeRow(row.id)} style={{ padding: '0.5rem', borderRadius: '0.5rem', background: 'transparent', border: 'none', color: '#3f3f46', cursor: 'pointer', transition: 'all 0.2s' }}>
                <Trash2 size={16} />
              </button>
            </div>

            {/* Bottom row: Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.75rem' }}>
              {/* Weight */}
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em', display: 'block', marginBottom: '0.375rem' }}>WEIGHT</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" value={row.weight} onChange={(e) => updateRow(row.id, 'weight', Number(e.target.value))} style={{ width: '100%', background: 'rgba(39,39,42,0.3)', border: '1px solid rgba(63,63,70,0.4)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center', fontSize: '1rem', fontFamily: 'monospace', fontWeight: 700, color: '#e4e4e7', outline: 'none' }} />
                  <span style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b' }}>kg</span>
                </div>
              </div>
              {/* Reps */}
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em', display: 'block', marginBottom: '0.375rem' }}>REPS</label>
                <input type="number" value={row.reps} onChange={(e) => updateRow(row.id, 'reps', Number(e.target.value))} style={{ width: '100%', background: 'rgba(39,39,42,0.3)', border: '1px solid rgba(63,63,70,0.4)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center', fontSize: '1rem', fontFamily: 'monospace', fontWeight: 700, color: '#e4e4e7', outline: 'none' }} />
              </div>
              {/* Sets */}
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em', display: 'block', marginBottom: '0.375rem' }}>SETS</label>
                <input type="number" value={row.sets} onChange={(e) => updateRow(row.id, 'sets', Number(e.target.value))} style={{ width: '100%', background: 'rgba(39,39,42,0.3)', border: '1px solid rgba(63,63,70,0.4)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center', fontSize: '1rem', fontFamily: 'monospace', fontWeight: 700, color: '#e4e4e7', outline: 'none' }} />
              </div>
              {/* Tonnage */}
              <div>
                <label style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em', display: 'block', marginBottom: '0.375rem' }}>TONNAGE</label>
                <div style={{ background: 'rgba(9,9,11,0.6)', border: '1px solid rgba(39,39,42,0.5)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center', fontSize: '1rem', fontFamily: 'monospace', fontWeight: 900, color: '#fafafa' }}>
                  {row.tonnage.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Add Row */}
        <button onClick={addRow} style={{ width: '100%', padding: '1rem', borderRadius: '1rem', border: '2px dashed #27272a', background: 'transparent', color: '#52525b', fontSize: '0.8rem', fontFamily: 'monospace', letterSpacing: '0.15em', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.2s' }}>
          <Plus size={18} /> ADD EXERCISE
        </button>
      </div>

      {/* ── MUSCLE STIMULUS GRAPH ── */}
      <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1rem', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#71717a', fontFamily: 'monospace', letterSpacing: '0.15em', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={16} style={{ color: '#34d399' }} /> MUSCLE STIMULUS GRAPH
        </h3>

        {/* Y-Axis labels + Vertical bar chart */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0', height: '220px', paddingBottom: '2rem', position: 'relative' }}>
          
          {/* Y-Axis scale lines */}
          {[0, 25, 50, 75, 100].map(val => (
            <div key={val} style={{ position: 'absolute', left: 0, right: 0, bottom: `${(val / 100) * 220 + 32}px`, borderTop: '1px solid rgba(39,39,42,0.4)', zIndex: 0 }}>
              <span style={{ position: 'absolute', left: 0, top: '-0.5rem', fontSize: '0.6rem', fontFamily: 'monospace', color: '#3f3f46' }}>{val}</span>
            </div>
          ))}

          {/* Bars container */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '0.5rem', flex: 1, marginLeft: '1.5rem', height: '100%', position: 'relative', zIndex: 1 }}>
            {muscleStimulus.map((m) => (
              <div key={m.muscle} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, maxWidth: '80px', height: '100%', justifyContent: 'flex-end' }}>
                {/* Percentage on top */}
                <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', fontWeight: 700, color: m.color, marginBottom: '0.375rem' }}>{m.percent}%</span>
                {/* The bar */}
                <div style={{
                  width: '100%',
                  height: `${Math.max((m.percent / 100) * 100, 3)}%`,
                  background: `linear-gradient(180deg, ${m.color}dd 0%, ${m.color}66 100%)`,
                  borderRadius: '0.5rem 0.5rem 0.25rem 0.25rem',
                  transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  boxShadow: `0 0 12px ${m.color}30`,
                  minHeight: '6px',
                  position: 'relative',
                }}></div>
                {/* Label below */}
                <span style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#71717a', marginTop: '0.5rem', textAlign: 'center', lineHeight: 1.1, fontWeight: 600 }}>{m.muscle}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Zone Legend */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(39,39,42,0.4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: '#52525b' }}></div>
            <span style={{ fontSize: '0.625rem', fontFamily: 'monospace', color: '#52525b' }}>{'<'}10 sets: Maintenance</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: '#34d399' }}></div>
            <span style={{ fontSize: '0.625rem', fontFamily: 'monospace', color: '#34d399' }}>10-20 sets: Growth Zone</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: '#fbbf24' }}></div>
            <span style={{ fontSize: '0.625rem', fontFamily: 'monospace', color: '#fbbf24' }}>20+ sets: High Volume</span>
          </div>
        </div>
      </div>

      {/* ── SUMMARY STATS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1rem', padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Dumbbell size={16} style={{ color: '#52525b' }} />
            <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em' }}>TOTAL TONNAGE</span>
          </div>
          <div>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: '#fafafa', fontFamily: 'monospace' }}>{totalTonnage.toLocaleString()}</span>
            <span style={{ fontSize: '0.875rem', color: '#52525b', marginLeft: '0.25rem' }}>kg</span>
          </div>
        </div>
        <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1rem', padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Shield size={16} style={{ color: '#52525b' }} />
            <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em' }}>RECOVERY COST</span>
          </div>
          <div>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: '#fafafa', fontFamily: 'monospace' }}>{recoveryCost}</span>
            <span style={{ fontSize: '0.875rem', color: '#52525b' }}>/100</span>
          </div>
        </div>
      </div>

      {/* ── VOLUME MULTIPLIER ── */}
      <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.15em' }}>WEEKLY VOLUME MULTIPLIER</span>
          <span style={{ fontSize: '1.125rem', fontFamily: 'monospace', fontWeight: 900, color: '#e4e4e7', background: '#27272a', padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #3f3f46' }}>{volumeMultiplier}×</span>
        </div>
        <input
          type="range" min="0.5" max="3" step="0.25" value={volumeMultiplier}
          onChange={(e) => setVolumeMultiplier(Number(e.target.value))}
          style={{ width: '100%', height: '6px', accentColor: '#34d399', cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', fontFamily: 'monospace', color: '#3f3f46', marginTop: '0.375rem' }}>
          <span>0.5× Deload</span>
          <span>1× Standard</span>
          <span>2× Overreach</span>
          <span>3× Peak</span>
        </div>
      </div>

    </div>
  );
}
