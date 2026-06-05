'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Droplets, Activity, Plus, RefreshCw, Info } from 'lucide-react';

interface FluidData {
  water: number; // ml
  electrolytes: number; // g
  creatine: number; // g
  citrulline: number; // g
}

export default function HypertrophyFluidLab() {
  const [fluids, setFluids] = useState<FluidData>({
    water: 0,
    electrolytes: 0,
    creatine: 0,
    citrulline: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('otc_fluids_v1');
    if (saved) {
      try {
        setFluids(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const saveFluids = (newFluids: FluidData) => {
    setFluids(newFluids);
    localStorage.setItem('otc_fluids_v1', JSON.stringify(newFluids));
  };

  const handleAddFluid = (type: keyof FluidData, amount: number) => {
    const next = { ...fluids, [type]: fluids[type] + amount };
    saveFluids(next);
  };

  const handleReset = () => {
    const reset = { water: 0, electrolytes: 0, creatine: 0, citrulline: 0 };
    saveFluids(reset);
  };

  // Canvas liquid animation logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let waveOffset = 0;

    // Particle pool for supplement fizz/bubbles
    interface Particle {
      x: number;
      y: number;
      radius: number;
      speedY: number;
      color: string;
    }

    const particles: Particle[] = [];

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      // Draw Beaker Glass Container
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      // Lip L -> Bottom L -> Bottom R -> Lip R
      ctx.moveTo(30, 20);
      ctx.lineTo(35, h - 20);
      ctx.lineTo(w - 35, h - 20);
      ctx.lineTo(w - 30, 20);
      ctx.stroke();

      // Measurement tick marks
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '7px monospace';
      for (let i = 1; i <= 6; i++) {
        const tickY = h - 20 - (i * (h - 60)) / 6;
        ctx.fillRect(w - 45, tickY, 8, 1.5);
        ctx.fillText(`${i * 500}ml`, w - 75, tickY + 3);
      }

      // Calculate fill level percentage based on 3000ml goal
      const fillPct = Math.min(1.0, fluids.water / 3000);
      const targetHeight = fillPct * (h - 50);

      // Draw Liquid Fill
      if (targetHeight > 0) {
        ctx.beginPath();
        const baseLiquidY = h - 20 - targetHeight;

        // Anabolic Potion Colors: tint changes depending on supplements logged
        // Base is blue/teal (hydration). If creatine -> white. If citrulline -> pink. If electrolytes -> gold.
        let r = 16, g = 185, b = 129; // Green-teal standard
        if (fluids.citrulline > 0) {
          r = 244; g = 63; b = 94; // Pink/Rose (citrulline pump)
        } else if (fluids.electrolytes > 0) {
          r = 245; g = 158; b = 11; // Amber/Gold (electrolytes)
        } else if (fluids.creatine > 0) {
          r = 139; g = 92; b = 246; // Purple (creatine)
        }

        const gradient = ctx.createLinearGradient(0, baseLiquidY, 0, h - 20);
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.7)`); // Liquid surface
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.2)`); // Base depth
        
        ctx.fillStyle = gradient;

        // Draw double sine wave surface
        ctx.moveTo(35, h - 20);
        for (let x = 35; x <= w - 35; x++) {
          const wave1 = Math.sin(x * 0.05 + waveOffset) * 4;
          const wave2 = Math.cos(x * 0.03 - waveOffset * 0.5) * 2;
          ctx.lineTo(x, baseLiquidY + wave1 + wave2);
        }
        ctx.lineTo(w - 35, h - 20);
        ctx.closePath();
        ctx.fill();

        // Spawn bubbles if supplements logged
        const supplementTotal = fluids.electrolytes + fluids.creatine + fluids.citrulline;
        if (supplementTotal > 0 && Math.random() < 0.15) {
          particles.push({
            x: 40 + Math.random() * (w - 80),
            y: h - 25,
            radius: 1 + Math.random() * 2.5,
            speedY: 0.5 + Math.random() * 1.5,
            color: fluids.citrulline > 0 ? 'rgba(244,63,94,0.6)' : fluids.electrolytes > 0 ? 'rgba(251,191,36,0.6)' : 'rgba(255,255,255,0.4)',
          });
        }

        // Update and draw particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.y -= p.speedY;

          // Float limits to water surface
          if (p.y < baseLiquidY) {
            particles.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }

      waveOffset += 0.05;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [fluids]);

  // Derived Telemetry Values
  const hydrationPct = Math.min(100, Math.round((fluids.water / 3000) * 100));
  const saturationIndex = Math.min(
    100,
    Math.round(
      (fluids.water / 3000) * 60 +
      (fluids.electrolytes >= 2 ? 15 : fluids.electrolytes * 7) +
      (fluids.creatine >= 5 ? 15 : fluids.creatine * 3) +
      (fluids.citrulline >= 6 ? 10 : fluids.citrulline * 1.5)
    )
  );

  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', background: 'rgba(24, 24, 27, 0.45)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1.25rem' }}>
      
      {/* LEFT COLUMN: Beaker Shaker Canvas */}
      <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#71717a', letterSpacing: '2px' }}>SHAKER VOLUME HUD</span>
        
        <canvas 
          ref={canvasRef} 
          width="200" 
          height="320" 
          style={{ 
            background: 'linear-gradient(180deg, rgba(9,9,11,0.8) 0%, rgba(9,9,11,0.5) 100%)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.02)',
            boxShadow: hydrationPct >= 80 ? '0 0 25px rgba(16,185,129,0.1)' : 'none'
          }} 
        />
        
        <button 
          onClick={handleReset}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#52525b',
            fontSize: '0.65rem',
            fontFamily: 'monospace',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'color 0.2s'
          }}
          onMouseOver={e => e.currentTarget.style.color = '#dc2626'}
          onMouseOut={e => e.currentTarget.style.color = '#52525b'}
        >
          <RefreshCw size={12} /> FLUSH RESERVOIR
        </button>
      </div>

      {/* RIGHT COLUMN: Controls & Index Diagnostics */}
      <div style={{ flex: '2 1 300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        <div>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Droplets size={22} color="var(--primary)" /> Hypertrophy Fluid Lab
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Manage intracellular water volume, pump agents, and hydration pipelines to max hypertrophy vectors.
          </p>
        </div>

        {/* METRICS READOUTS */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div style={{ background: 'rgba(9,9,11,0.6)', border: '1px solid rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '12px' }}>
            <span style={{ fontSize: '0.60rem', fontFamily: 'monospace', color: '#52525b', display: 'block', letterSpacing: '0.5px' }}>ANABOLIC SATURATION INDEX</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 900, color: saturationIndex >= 80 ? '#10b981' : '#fafafa', fontFamily: 'monospace' }}>
              {saturationIndex}%
            </span>
          </div>

          <div style={{ background: 'rgba(9,9,11,0.6)', border: '1px solid rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '12px' }}>
            <span style={{ fontSize: '0.60rem', fontFamily: 'monospace', color: '#52525b', display: 'block', letterSpacing: '0.5px' }}>DAILY HYDRATION VOL.</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#3b82f6', fontFamily: 'monospace' }}>
              {fluids.water} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/ 3000ml</span>
            </span>
          </div>
        </div>

        {/* FLUID CONTROLS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#71717a', letterSpacing: '1px' }}>ACTIVATE SATURATION PIPELINES:</span>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem' }}>
            
            {/* Water */}
            <button 
              onClick={() => handleAddFluid('water', 250)}
              className="btn-secondary"
              style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}
            >
              <span>💧 Water</span>
              <span style={{ color: 'var(--primary)' }}>+250ml</span>
            </button>
            <button 
              onClick={() => handleAddFluid('water', 500)}
              className="btn-secondary"
              style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}
            >
              <span>💧 Water</span>
              <span style={{ color: 'var(--primary)' }}>+500ml</span>
            </button>

            {/* Electrolytes */}
            <button 
              onClick={() => handleAddFluid('electrolytes', 1)}
              className="btn-secondary"
              style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}
            >
              <span>🧂 Electrolytes</span>
              <span style={{ color: '#fbbf24' }}>+{fluids.electrolytes}g</span>
            </button>

            {/* Creatine */}
            <button 
              onClick={() => handleAddFluid('creatine', 5)}
              className="btn-secondary"
              style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}
            >
              <span>⚡ Creatine</span>
              <span style={{ color: '#8b5cf6' }}>+{fluids.creatine}g</span>
            </button>

            {/* Citrulline */}
            <button 
              onClick={() => handleAddFluid('citrulline', 6)}
              className="btn-secondary"
              style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700 }}
            >
              <span>🧪 Citrulline (Pump)</span>
              <span style={{ color: '#f43f5e' }}>+{fluids.citrulline}g</span>
            </button>

          </div>
        </div>

        {/* FEEDBACK WARNING */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(59,130,246,0.03)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid rgba(59,130,246,0.1)' }}>
          <Info size={16} color="#3b82f6" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.72rem', color: '#3b82f6', lineHeight: 1.4 }}>
            {hydrationPct >= 80 
              ? '🚀 Intracellular pressure fully secured. Muscle fibers are saturated and positioned for peak hypertrophy mechanics.'
              : '⚠️ Intracellular dehydration warnings active. Cell volume is low, hindering nutrient transport. Drink water to restore pressure.'}
          </span>
        </div>

      </div>

    </div>
  );
}
