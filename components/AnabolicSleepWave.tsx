'use client';

import React, { useMemo } from 'react';
import { Sparkles, Moon, Zap, Activity } from 'lucide-react';

interface SleepWaveProps {
  sleepHours: number;
}

export default function AnabolicSleepWave({ sleepHours }: SleepWaveProps) {
  // Generate sleep wave and GH wave paths dynamically
  const waveDetails = useMemo(() => {
    const hours = Math.max(1, Math.min(12, sleepHours));
    
    // Width of the SVG is 500, height is 150
    const w = 500;
    const h = 150;
    
    const startX = 30;
    const endX = w - 30;
    const plotWidth = endX - startX;

    // Define points of sleep cycles: REM = high, Light = medium, Deep = low (bottom)
    // GH is highest during Deep sleep
    const sleepPoints: { x: number; y: number }[] = [];
    const ghPoints: { x: number; y: number }[] = [];

    const numCycles = Math.max(1, Math.floor(hours / 1.8)); // Standard sleep cycle is 90 mins (1.5h)

    sleepPoints.push({ x: startX, y: h - 60 }); // Start awake/light
    ghPoints.push({ x: startX, y: h - 15 });   // GH starts low

    for (let i = 0; i <= 50; i++) {
      const pct = i / 50;
      const x = startX + pct * plotWidth;
      const t = pct * hours; // Hours elapsed

      // Generate a sleep cycle wave: combination of sine waves representing cycles
      // 0 = Awake, 1 = REM, 2 = Light, 3 = Deep
      // Amplitude scales down slightly later in the night (less deep sleep, more REM)
      const cycleFrequency = (pct * numCycles * Math.PI * 2);
      const sleepDepth = Math.sin(cycleFrequency - Math.PI / 2); // starts going deep
      
      // Scale deep sleep as night progresses (deep sleep is dominant in first half)
      const progressionFactor = Math.max(0.2, 1.0 - pct * 0.5);
      const waveValue = 1.5 + (sleepDepth * 1.5 * progressionFactor); // range 0 to 3

      // Map waveValue (0-3) to SVG Y coordinates: 0 (Awake) = Y:30, 3 (Deep) = Y:120
      const sleepY = 30 + (waveValue / 3) * 90;
      sleepPoints.push({ x, y: sleepY });

      // GH spikes: highly correlated with Deep Sleep (waveValue close to 3)
      // Height of spikes scales with sleep hours (longer sleep = better hormone regulation)
      const ghSaturate = Math.max(0, waveValue - 1.2) / 1.8; // only active in deeper sleep
      const qualityFactor = hours >= 7 ? 1.0 : hours >= 5 ? 0.6 : 0.2;
      const ghValue = ghSaturate * 90 * qualityFactor * (1.0 - pct * 0.3); // drops later in the night

      const ghY = h - 20 - ghValue;
      ghPoints.push({ x, y: ghY });
    }

    // Build SVG path strings
    const sleepPath = sleepPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const ghPath = ghPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    // Calculate diagnostic readings
    const ghPeak = (hours >= 7 ? 4.5 + (hours - 7) * 0.4 : hours * 0.6).toFixed(1);
    const synthesisRating = Math.min(100, Math.round((hours / 8.5) * 100));

    return {
      sleepPath,
      ghPath,
      ghPeak,
      synthesisRating,
      hours,
      sleepPoints
    };
  }, [sleepHours]);

  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'rgba(24,24,27,0.45)', border: '1px solid rgba(255,255,255,0.05)' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Moon size={20} color="#818cf8" /> Anabolic Sleep Wave & GH Telemetry
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Growth Hormone spikes and muscle protein synthesis tracking derived from active sleep cycles.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.65rem', fontFamily: 'monospace' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '12px', height: '2px', background: '#818cf8' }} />
            <span>Sleep Cycle</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '12px', height: '2px', background: '#f59e0b', strokeDasharray: '3 3' }} />
            <span>Growth Hormone (GH)</span>
          </div>
        </div>
      </div>

      {/* GRAPH CONTAINER */}
      <div style={{ position: 'relative', background: 'rgba(9, 9, 11, 0.6)', border: '1px solid rgba(255,255,255,0.02)', padding: '1.5rem 1rem 1rem', borderRadius: '16px' }}>
        
        {/* Y Axis Grid Labels */}
        <div style={{ position: 'absolute', left: '10px', top: '25px', fontSize: '8px', fontFamily: 'monospace', color: '#3f3f46' }}>AWAKE</div>
        <div style={{ position: 'absolute', left: '10px', top: '70px', fontSize: '8px', fontFamily: 'monospace', color: '#3f3f46' }}>REM / LIGHT</div>
        <div style={{ position: 'absolute', left: '10px', top: '115px', fontSize: '8px', fontFamily: 'monospace', color: '#3f3f46' }}>DEEP SLEEP</div>

        {/* Dynamic SVG Wave */}
        <svg width="100%" height="150" viewBox="0 0 500 150" style={{ overflow: 'visible' }}>
          {/* Grid lines */}
          <line x1="30" y1="30" x2="470" y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          <line x1="30" y1="75" x2="470" y2="75" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          <line x1="30" y1="120" x2="470" y2="120" stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="2 2" />

          {/* Sleep Cycle Path */}
          <path 
            d={waveDetails.sleepPath} 
            fill="none" 
            stroke="#818cf8" 
            strokeWidth="3" 
            style={{ transition: 'd 0.8s ease' }}
          />

          {/* Growth Hormone Path (Neon Glow) */}
          <path 
            d={waveDetails.ghPath} 
            fill="none" 
            stroke="#f59e0b" 
            strokeWidth="2.5" 
            strokeDasharray="4 4"
            style={{ 
              transition: 'd 0.8s ease',
              filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.5))'
            }}
          />

          {/* Hour markers on X axis */}
          {Array.from({ length: Math.ceil(waveDetails.hours) + 1 }).map((_, idx) => {
            const plotWidth = 500 - 60;
            const x = 30 + (idx / waveDetails.hours) * plotWidth;
            if (x > 470) return null;
            return (
              <g key={idx}>
                <line x1={x} y1="130" x2={x} y2="135" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                <text x={x} y="145" fontSize="7" fill="#52525b" textAnchor="middle" fontFamily="monospace">
                  {idx}h
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* DIAGNOSTIC TELEMETRY READOUTS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
        
        <div style={{ background: 'rgba(9,9,11,0.4)', padding: '1rem', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px', textAlign: 'center' }}>
          <span style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', display: 'block', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>PEAK GH LEVEL</span>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Zap size={14} /> {waveDetails.ghPeak} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ng/mL</span>
          </div>
        </div>

        <div style={{ background: 'rgba(9,9,11,0.4)', padding: '1rem', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px', textAlign: 'center' }}>
          <span style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', display: 'block', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>FIBER REPAIR RATE</span>
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Activity size={14} /> {waveDetails.synthesisRating}%
          </div>
        </div>

        <div style={{ background: 'rgba(9,9,11,0.4)', padding: '1rem', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px', textAlign: 'center' }}>
          <span style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', display: 'block', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>ANABOLIC STATUS</span>
          <div style={{ fontSize: '1.1rem', fontWeight: 900, color: waveDetails.hours >= 7.5 ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', textTransform: 'uppercase' }}>
            {waveDetails.hours >= 7.5 ? 'Peak Recovery' : waveDetails.hours >= 6 ? 'Sub-Optimal' : 'Catabolic Risk'}
          </div>
        </div>

      </div>

    </div>
  );
}
