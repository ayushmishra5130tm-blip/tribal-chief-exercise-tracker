'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, Heart, ShieldAlert, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

interface DRIData {
  score: number;
  soreness: number; // 1-10
  jointComfort: number; // 1-10
  motivation: number; // 1-10
  restingHr: number; // bpm
  date: string;
}

interface DailyReadinessIndexProps {
  onSave?: (score: number) => void;
}

export default function DailyReadinessIndex({ onSave }: DailyReadinessIndexProps) {
  const [soreness, setSoreness] = useState<number>(3);
  const [jointComfort, setJointComfort] = useState<number>(8);
  const [motivation, setMotivation] = useState<number>(8);
  const [restingHr, setRestingHr] = useState<number>(65);
  const [savedData, setSavedData] = useState<DRIData | null>(null);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('otc_dri_v1');
    if (saved) {
      try {
        const parsed: DRIData = JSON.parse(saved);
        setSavedData(parsed);
        setSoreness(parsed.soreness);
        setJointComfort(parsed.jointComfort);
        setMotivation(parsed.motivation);
        setRestingHr(parsed.restingHr);
      } catch (e) {}
    }
  }, []);

  // Compute live score
  const calculateScore = () => {
    // Soreness: 1 is best, 10 is worst
    const sorenessScore = ((10 - soreness) / 9) * 100;
    // Joint Comfort: 10 is best, 1 is worst
    const jointScore = ((jointComfort - 1) / 9) * 100;
    // Motivation: 10 is best, 1 is worst
    const motivationScore = ((motivation - 1) / 9) * 100;
    // Resting HR deviation from baseline 60 bpm
    const hrDeviation = Math.abs(restingHr - 60);
    const hrScore = Math.max(0, 100 - hrDeviation * 4);

    // Weighted average
    const finalScore = Math.round(
      sorenessScore * 0.3 +
      jointScore * 0.3 +
      motivationScore * 0.2 +
      hrScore * 0.2
    );

    return Math.max(0, Math.min(100, finalScore));
  };

  const currentScore = calculateScore();

  const handleSave = () => {
    const data: DRIData = {
      score: currentScore,
      soreness,
      jointComfort,
      motivation,
      restingHr,
      date: new Date().toDateString(),
    };

    localStorage.setItem('otc_dri_v1', JSON.stringify(data));
    setSavedData(data);
    
    // Call the parent callback if provided
    if (onSave) {
      onSave(currentScore);
    }

    // Trigger custom event so page.tsx receives instant update if needed
    window.dispatchEvent(new Event('otc_dri_updated'));
  };

  // Color helper based on readiness score
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981'; // Green
    if (score >= 70) return '#fbbf24'; // Yellow/Amber
    return '#ef4444'; // Red
  };

  const scoreColor = getScoreColor(currentScore);

  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', background: 'rgba(24, 24, 27, 0.45)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1.25rem' }}>
      
      {/* LEFT COLUMN: Circular Gauge HUD */}
      <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#71717a', letterSpacing: '2px' }}>READINESS HUD</span>
        
        <div style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Background Ring */}
          <svg width="160" height="160" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.03)" strokeWidth="6" fill="transparent" />
            <circle 
              cx="50" cy="50" r="42" 
              stroke={scoreColor} 
              strokeWidth="6" 
              fill="transparent" 
              strokeDasharray="263.9"
              strokeDashoffset={263.9 - (263.9 * currentScore) / 100}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          
          <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fafafa', fontFamily: 'monospace', lineHeight: 1 }}>{currentScore}%</span>
            <span style={{ fontSize: '0.55rem', fontFamily: 'monospace', letterSpacing: '0.15em', color: '#71717a', marginTop: '4px' }}>READINESS SCORE</span>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          {currentScore < 70 ? (
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(239,68,68,0.1)', padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(239,68,68,0.2)' }}>
              <ShieldAlert size={12} /> DELOAD ACTIVE (-10%)
            </span>
          ) : (
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(16,185,129,0.1)', padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.2)' }}>
              <CheckCircle2 size={12} /> CAPACITY AUTHORIZED
            </span>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Sliders & Diagnostics */}
      <div style={{ flex: '2 1 300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        <div>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sliders size={22} color="var(--primary)" /> Pre-Workout Readiness Index
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Complete the assessment daily. Scores under 70% automatically regulate your target workout loads down by 10% to prevent CNS exhaustion and joint wear.
          </p>
        </div>

        {/* INPUT PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Soreness */}
          <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(255,255,255,0.03)', padding: '0.75rem 1rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 600 }}>
              <span style={{ color: '#71717a' }}>⚡ Muscle Soreness</span>
              <span style={{ color: soreness > 6 ? '#ef4444' : soreness > 3 ? '#fbbf24' : '#10b981', fontFamily: 'monospace' }}>
                {soreness}/10 ({soreness === 1 ? 'Fresh' : soreness === 10 ? 'Crippled' : soreness > 6 ? 'Highly Sore' : 'Manageable'})
              </span>
            </div>
            <input 
              type="range" min="1" max="10" step="1" 
              value={soreness} 
              onChange={e => setSoreness(Number(e.target.value))} 
              style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
          </div>

          {/* Joint Comfort */}
          <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(255,255,255,0.03)', padding: '0.75rem 1rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 600 }}>
              <span style={{ color: '#71717a' }}>🦴 Joint Health & Fluidity</span>
              <span style={{ color: jointComfort < 5 ? '#ef4444' : jointComfort < 8 ? '#fbbf24' : '#10b981', fontFamily: 'monospace' }}>
                {jointComfort}/10 ({jointComfort === 10 ? 'Lubricated' : jointComfort === 1 ? 'Aching' : jointComfort > 7 ? 'Good' : 'Stiff'})
              </span>
            </div>
            <input 
              type="range" min="1" max="10" step="1" 
              value={jointComfort} 
              onChange={e => setJointComfort(Number(e.target.value))} 
              style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
          </div>

          {/* Motivation */}
          <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(255,255,255,0.03)', padding: '0.75rem 1rem', borderRadius: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 600 }}>
              <span style={{ color: '#71717a' }}>🔥 Mental Drive / Focus</span>
              <span style={{ color: motivation < 5 ? '#ef4444' : motivation < 8 ? '#fbbf24' : '#10b981', fontFamily: 'monospace' }}>
                {motivation}/10 ({motivation === 10 ? 'Unstoppable' : motivation === 1 ? 'Apathetic' : motivation > 7 ? 'High' : 'Lazy'})
              </span>
            </div>
            <input 
              type="range" min="1" max="10" step="1" 
              value={motivation} 
              onChange={e => setMotivation(Number(e.target.value))} 
              style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
          </div>

          {/* Resting HR */}
          <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(255,255,255,0.03)', padding: '0.75rem 1rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Heart size={16} color="#ef4444" className={restingHr > 75 ? 'animate-pulse' : ''} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#71717a' }}>Resting Heart Rate</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input 
                type="number" min="40" max="120" 
                value={restingHr} 
                onChange={e => setRestingHr(Number(e.target.value))} 
                style={{ 
                  width: '4.5rem', 
                  background: 'rgba(9,9,11,0.6)', 
                  border: '1px solid rgba(255,255,255,0.08)', 
                  borderRadius: '6px', 
                  padding: '4px', 
                  textAlign: 'center', 
                  color: '#fff', 
                  fontWeight: 700, 
                  fontFamily: 'monospace' 
                }} 
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>BPM</span>
            </div>
          </div>

        </div>

        {/* ACTION BUTTON */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          {savedData && (
            <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#71717a' }}>
              Last Assessment: {savedData.date} (Score: {savedData.score}%)
            </span>
          )}
          <button 
            onClick={handleSave}
            className="btn-primary"
            style={{ 
              marginLeft: 'auto', 
              padding: '0.75rem 1.5rem', 
              fontSize: '0.8rem', 
              fontWeight: 800,
              boxShadow: currentScore < 70 ? '0 0 15px rgba(239,68,68,0.2)' : '0 0 15px rgba(16,185,129,0.2)'
            }}
          >
            <Sparkles size={14} style={{ marginRight: '6px' }} /> Save Assessment
          </button>
        </div>

        {/* EXPLANATORY TACTICAL ADVICE */}
        {currentScore < 70 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239,68,68,0.03)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.1)' }}>
            <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.72rem', color: '#ef4444', lineHeight: 1.4 }}>
              CNS fatigue threshold exceeded. A 10% deload has been automatically injected into suggested weight targets for all logged exercises. Focus on slow concentric movements and active recovery.
            </span>
          </div>
        )}

      </div>

    </div>
  );
}
