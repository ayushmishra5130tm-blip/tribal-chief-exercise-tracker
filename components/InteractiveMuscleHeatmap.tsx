'use client';

import React, { useState, useMemo } from 'react';
import { Shield, Zap, Info } from 'lucide-react';

interface MuscleHeatmapProps {
  recoveryStatus: { name: string; percent: number }[];
  onSelectCategory?: (category: string) => void;
  accentColor?: string;
}

// Map muscle categories to CSS colors
const getRecoveryColor = (percent: number, accent: string) => {
  if (percent <= 20) return accent; // Fatigued - uses theme accent color (e.g. Red)
  if (percent <= 50) return '#f59e0b'; // Amber/Orange
  if (percent <= 80) return '#eab308'; // Yellow
  return '#10b981'; // Green (Recovered)
};

const getRecoveryStatusText = (percent: number) => {
  if (percent <= 20) return 'FATIGUED (Danger Zone)';
  if (percent <= 50) return 'RECOVERING (Moderate Load)';
  if (percent <= 80) return 'READY FOR HYPERTROPHY';
  return 'FULLY RECOVERED (God Mode)';
};

export default function InteractiveMuscleHeatmap({ recoveryStatus, onSelectCategory, accentColor = '#dc2626' }: MuscleHeatmapProps) {
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);

  // Convert recoveryStatus list to a record for easy access
  const statusMap = useMemo(() => {
    const map: Record<string, number> = {};
    recoveryStatus.forEach((item) => {
      map[item.name.toUpperCase()] = item.percent;
    });
    return map;
  }, [recoveryStatus]);

  const muscleColor = (cat: string) => {
    const pct = statusMap[cat.toUpperCase()] ?? 100;
    return getRecoveryColor(pct, accentColor);
  };

  const getPercent = (cat: string) => {
    return statusMap[cat.toUpperCase()] ?? 100;
  };

  const handleGroupClick = (cat: string) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    }
  };

  // SVGs render outlines of front and back body. Let's make them highly aesthetic and wireframe-y
  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap size={22} color="var(--primary)" /> Biomechanic Neural Heatmap
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Click muscle sectors to filter protocols & load presets.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.65rem', fontFamily: 'monospace' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: accentColor, boxShadow: `0 0 6px ${accentColor}` }} />
            <span>Fatigued</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 6px #f59e0b' }} />
            <span>Recovering</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
            <span>Recovered</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center', alignItems: 'center' }}>
        {/* FRONT VIEW */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.1em' }}>FRONT SEGMENT</span>
          <svg width="150" height="300" viewBox="0 0 100 200" style={{ filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.5))' }}>
            {/* Background Grid Lines */}
            <line x1="10" y1="10" x2="90" y2="10" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            <line x1="10" y1="100" x2="90" y2="100" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            <line x1="10" y1="150" x2="90" y2="150" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            
            {/* Head (Wireframe outline) */}
            <circle cx="50" cy="18" r="8" fill="none" stroke="#27272a" strokeWidth="1" />
            <circle cx="50" cy="18" r="4" fill="none" stroke="#3f3f46" strokeWidth="0.5" strokeDasharray="1 1" />

            {/* CRANIAL CERVICAL - Neck (Front) */}
            <polygon 
              points="47,26 53,26 54,32 46,32" 
              fill={hoveredGroup === 'CRANIAL CERVICAL' ? `${muscleColor('CRANIAL CERVICAL')}44` : `${muscleColor('CRANIAL CERVICAL')}22`}
              stroke={muscleColor('CRANIAL CERVICAL')}
              strokeWidth={hoveredGroup === 'CRANIAL CERVICAL' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('CRANIAL CERVICAL')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('CRANIAL CERVICAL')}
            />

            {/* UPPER PUSH - Chest & Shoulders (Front) */}
            {/* Chest Left */}
            <polygon 
              points="38,42 50,42 50,56 36,53" 
              fill={hoveredGroup === 'UPPER PUSH' ? `${muscleColor('UPPER PUSH')}44` : `${muscleColor('UPPER PUSH')}22`}
              stroke={muscleColor('UPPER PUSH')}
              strokeWidth={hoveredGroup === 'UPPER PUSH' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PUSH')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PUSH')}
            />
            {/* Chest Right */}
            <polygon 
              points="50,42 62,42 64,53 50,56" 
              fill={hoveredGroup === 'UPPER PUSH' ? `${muscleColor('UPPER PUSH')}44` : `${muscleColor('UPPER PUSH')}22`}
              stroke={muscleColor('UPPER PUSH')}
              strokeWidth={hoveredGroup === 'UPPER PUSH' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PUSH')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PUSH')}
            />
            {/* Shoulder L */}
            <polygon 
              points="30,42 38,42 36,50 31,48" 
              fill={hoveredGroup === 'UPPER PUSH' ? `${muscleColor('UPPER PUSH')}44` : `${muscleColor('UPPER PUSH')}22`}
              stroke={muscleColor('UPPER PUSH')}
              strokeWidth={hoveredGroup === 'UPPER PUSH' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PUSH')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PUSH')}
            />
            {/* Shoulder R */}
            <polygon 
              points="62,42 70,42 69,48 64,50" 
              fill={hoveredGroup === 'UPPER PUSH' ? `${muscleColor('UPPER PUSH')}44` : `${muscleColor('UPPER PUSH')}22`}
              stroke={muscleColor('UPPER PUSH')}
              strokeWidth={hoveredGroup === 'UPPER PUSH' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PUSH')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PUSH')}
            />

            {/* UPPER PULL - Biceps (Front) */}
            {/* Arm Left */}
            <polygon 
              points="31,48 36,50 33,65 29,62" 
              fill={hoveredGroup === 'UPPER PULL' ? `${muscleColor('UPPER PULL')}44` : `${muscleColor('UPPER PULL')}22`}
              stroke={muscleColor('UPPER PULL')}
              strokeWidth={hoveredGroup === 'UPPER PULL' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PULL')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PULL')}
            />
            {/* Arm Right */}
            <polygon 
              points="64,50 69,48 71,62 67,65" 
              fill={hoveredGroup === 'UPPER PULL' ? `${muscleColor('UPPER PULL')}44` : `${muscleColor('UPPER PULL')}22`}
              stroke={muscleColor('UPPER PULL')}
              strokeWidth={hoveredGroup === 'UPPER PULL' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PULL')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PULL')}
            />

            {/* DAILY ARMS_ABS - Abs & Forearms (Front) */}
            {/* Core / Abs */}
            <polygon 
              points="36,53 64,53 62,88 38,88" 
              fill={hoveredGroup === 'DAILY ARMS_ABS' ? `${muscleColor('DAILY ARMS_ABS')}44` : `${muscleColor('DAILY ARMS_ABS')}22`}
              stroke={muscleColor('DAILY ARMS_ABS')}
              strokeWidth={hoveredGroup === 'DAILY ARMS_ABS' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('DAILY ARMS_ABS')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('DAILY ARMS_ABS')}
            />
            {/* Forearm L */}
            <polygon 
              points="29,62 33,65 30,85 27,82" 
              fill={hoveredGroup === 'DAILY ARMS_ABS' ? `${muscleColor('DAILY ARMS_ABS')}44` : `${muscleColor('DAILY ARMS_ABS')}22`}
              stroke={muscleColor('DAILY ARMS_ABS')}
              strokeWidth={hoveredGroup === 'DAILY ARMS_ABS' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('DAILY ARMS_ABS')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('DAILY ARMS_ABS')}
            />
            {/* Forearm R */}
            <polygon 
              points="67,65 71,62 73,82 70,85" 
              fill={hoveredGroup === 'DAILY ARMS_ABS' ? `${muscleColor('DAILY ARMS_ABS')}44` : `${muscleColor('DAILY ARMS_ABS')}22`}
              stroke={muscleColor('DAILY ARMS_ABS')}
              strokeWidth={hoveredGroup === 'DAILY ARMS_ABS' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('DAILY ARMS_ABS')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('DAILY ARMS_ABS')}
            />

            {/* LOWER BODY - Legs (Front Quads & Shin) */}
            {/* Quad Left */}
            <polygon 
              points="38,88 50,88 47,135 37,135" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Quad Right */}
            <polygon 
              points="50,88 62,88 63,135 53,135" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Shin L */}
            <polygon 
              points="37,135 47,135 44,185 39,185" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Shin R */}
            <polygon 
              points="53,135 63,135 61,185 56,185" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
          </svg>
        </div>

        {/* BACK VIEW */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.1em' }}>BACK SEGMENT</span>
          <svg width="150" height="300" viewBox="0 0 100 200" style={{ filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.5))' }}>
            {/* Background Grid Lines */}
            <line x1="10" y1="10" x2="90" y2="10" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            <line x1="10" y1="100" x2="90" y2="100" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
            <line x1="10" y1="150" x2="90" y2="150" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />

            {/* Head (Back outline) */}
            <circle cx="50" cy="18" r="8" fill="none" stroke="#27272a" strokeWidth="1" />
            <circle cx="50" cy="18" r="3" fill="none" stroke="#3f3f46" strokeWidth="0.5" strokeDasharray="1 1" />

            {/* CRANIAL CERVICAL - Upper Traps (Back) */}
            <polygon 
              points="43,32 57,32 59,42 41,42" 
              fill={hoveredGroup === 'CRANIAL CERVICAL' ? `${muscleColor('CRANIAL CERVICAL')}44` : `${muscleColor('CRANIAL CERVICAL')}22`}
              stroke={muscleColor('CRANIAL CERVICAL')}
              strokeWidth={hoveredGroup === 'CRANIAL CERVICAL' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('CRANIAL CERVICAL')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('CRANIAL CERVICAL')}
            />

            {/* UPPER PULL - Back & Lats (Back) */}
            {/* Lats L */}
            <polygon 
              points="41,42 50,42 50,75 37,70" 
              fill={hoveredGroup === 'UPPER PULL' ? `${muscleColor('UPPER PULL')}44` : `${muscleColor('UPPER PULL')}22`}
              stroke={muscleColor('UPPER PULL')}
              strokeWidth={hoveredGroup === 'UPPER PULL' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PULL')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PULL')}
            />
            {/* Lats R */}
            <polygon 
              points="50,42 59,42 63,70 50,75" 
              fill={hoveredGroup === 'UPPER PULL' ? `${muscleColor('UPPER PULL')}44` : `${muscleColor('UPPER PULL')}22`}
              stroke={muscleColor('UPPER PULL')}
              strokeWidth={hoveredGroup === 'UPPER PULL' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PULL')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PULL')}
            />

            {/* UPPER PUSH - Triceps (Back) */}
            {/* Arm Left */}
            <polygon 
              points="30,42 35,44 32,58 28,55" 
              fill={hoveredGroup === 'UPPER PUSH' ? `${muscleColor('UPPER PUSH')}44` : `${muscleColor('UPPER PUSH')}22`}
              stroke={muscleColor('UPPER PUSH')}
              strokeWidth={hoveredGroup === 'UPPER PUSH' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PUSH')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PUSH')}
            />
            {/* Arm Right */}
            <polygon 
              points="65,44 70,42 72,55 68,58" 
              fill={hoveredGroup === 'UPPER PUSH' ? `${muscleColor('UPPER PUSH')}44` : `${muscleColor('UPPER PUSH')}22`}
              stroke={muscleColor('UPPER PUSH')}
              strokeWidth={hoveredGroup === 'UPPER PUSH' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('UPPER PUSH')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('UPPER PUSH')}
            />

            {/* DAILY ARMS_ABS - Lower Back & Forearms (Back) */}
            {/* Lower Back */}
            <polygon 
              points="37,70 63,70 61,88 39,88" 
              fill={hoveredGroup === 'DAILY ARMS_ABS' ? `${muscleColor('DAILY ARMS_ABS')}44` : `${muscleColor('DAILY ARMS_ABS')}22`}
              stroke={muscleColor('DAILY ARMS_ABS')}
              strokeWidth={hoveredGroup === 'DAILY ARMS_ABS' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('DAILY ARMS_ABS')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('DAILY ARMS_ABS')}
            />
            {/* Forearm L */}
            <polygon 
              points="28,55 32,58 29,80 26,77" 
              fill={hoveredGroup === 'DAILY ARMS_ABS' ? `${muscleColor('DAILY ARMS_ABS')}44` : `${muscleColor('DAILY ARMS_ABS')}22`}
              stroke={muscleColor('DAILY ARMS_ABS')}
              strokeWidth={hoveredGroup === 'DAILY ARMS_ABS' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('DAILY ARMS_ABS')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('DAILY ARMS_ABS')}
            />
            {/* Forearm R */}
            <polygon 
              points="68,58 72,55 74,77 71,80" 
              fill={hoveredGroup === 'DAILY ARMS_ABS' ? `${muscleColor('DAILY ARMS_ABS')}44` : `${muscleColor('DAILY ARMS_ABS')}22`}
              stroke={muscleColor('DAILY ARMS_ABS')}
              strokeWidth={hoveredGroup === 'DAILY ARMS_ABS' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('DAILY ARMS_ABS')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('DAILY ARMS_ABS')}
            />

            {/* LOWER BODY - Glutes, Hamstrings, Calves (Back) */}
            {/* Glute Left */}
            <polygon 
              points="39,88 50,88 49,112 38,112" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Glute Right */}
            <polygon 
              points="50,88 61,88 62,112 51,112" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Hamstring L */}
            <polygon 
              points="38,112 49,112 47,145 37,145" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Hamstring R */}
            <polygon 
              points="51,112 62,112 63,145 53,145" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Calf L */}
            <polygon 
              points="37,145 47,145 44,185 39,185" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
            {/* Calf R */}
            <polygon 
              points="53,145 63,145 61,185 56,185" 
              fill={hoveredGroup === 'LOWER BODY' ? `${muscleColor('LOWER BODY')}44` : `${muscleColor('LOWER BODY')}22`}
              stroke={muscleColor('LOWER BODY')}
              strokeWidth={hoveredGroup === 'LOWER BODY' ? 2 : 1}
              style={{ cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={() => setHoveredGroup('LOWER BODY')}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => handleGroupClick('LOWER BODY')}
            />
          </svg>
        </div>
      </div>

      {/* TELEMETRY FEEDBACK PANEL */}
      <div style={{ marginTop: '0.5rem', background: 'rgba(9, 9, 11, 0.4)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
        {hoveredGroup ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: muscleColor(hoveredGroup), letterSpacing: '1px', textTransform: 'uppercase' }}>
                {hoveredGroup.replace('_', ' ')}
              </span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'monospace' }}>
                {getPercent(hoveredGroup)}% RECOVERED
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Status: <span style={{ color: '#fff', fontWeight: 600 }}>{getRecoveryStatusText(getPercent(hoveredGroup))}</span>.
              {getPercent(hoveredGroup) <= 40
                ? ' Warning: Training load should be restricted. High risk of fiber catabolism.'
                : ' Optimal condition. Cleared for high-intensity mechanical tension.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
            <Info size={16} />
            <span style={{ fontSize: '0.75rem' }}>Hover over any muscle group segment to retrieve raw physiological telemetry.</span>
          </div>
        )}
      </div>
    </div>
  );
}
