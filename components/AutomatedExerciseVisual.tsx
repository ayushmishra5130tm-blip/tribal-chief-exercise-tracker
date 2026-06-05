'use client';
import React, { useState } from 'react';

interface ExerciseCardProps {
  exercise: {
    exerciseKey: string;
    exerciseName: string;
    targetMuscle: string;
    bodyPart: string;
    equipmentUsed: string;
    executionGuide: string;
    defaultSets: number;
    defaultReps: string;
    isDaily: boolean;
    zone: string;
  };
  onLog?: (name: string) => void;
}

const zoneColors: Record<string, { accent: string; border: string; bg: string; label: string }> = {
  cranial_cervical: { accent: 'text-violet-400', border: 'border-violet-500/30', bg: 'bg-violet-500/10', label: 'CRANIAL & CERVICAL' },
  upper_push: { accent: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500/10', label: 'UPPER PUSH' },
  upper_pull: { accent: 'text-sky-400', border: 'border-sky-500/30', bg: 'bg-sky-500/10', label: 'UPPER PULL' },
  lower_body: { accent: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', label: 'LOWER BODY' },
  daily_arms_abs: { accent: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', label: 'DAILY ARMS & ABS' },
};

export default function AutomatedExerciseVisual({ exercise, onLog }: ExerciseCardProps) {
  const [imgError, setImgError] = useState(false);
  const animationUrl = `/assets/exercises/${exercise.exerciseKey}.gif`;
  const fallbackUrl = `/assets/exercises/thumbnails/${exercise.exerciseKey}.svg`;
  const zone = zoneColors[exercise.zone] || zoneColors.upper_push;

  return (
    <div className={`bg-zinc-900/70 border ${zone.border} rounded-xl overflow-hidden transition-all duration-300 hover:border-zinc-600 hover:shadow-lg group`}>
      
      {/* AUTOMATED ANIMATION BOX */}
      <div className="relative w-full aspect-video bg-black overflow-hidden">
        {!imgError ? (
          <img
            src={animationUrl}
            alt={`${exercise.exerciseName} execution form demonstration`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          /* Procedural SVG fallback when no GIF is available */
          <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 relative">
            <div className="absolute inset-0 bg-gradient-to-br from-zinc-900/60 to-black"></div>
            <div className="relative z-10 flex flex-col items-center gap-3">
              <svg width="64" height="64" viewBox="0 0 64 64" className="opacity-30">
                <circle cx="32" cy="14" r="7" fill="#a1a1aa" />
                <line x1="32" y1="21" x2="32" y2="42" stroke="#a1a1aa" strokeWidth="2.5" />
                <line x1="32" y1="28" x2="20" y2="36" stroke="#a1a1aa" strokeWidth="2.5" />
                <line x1="32" y1="28" x2="44" y2="36" stroke="#a1a1aa" strokeWidth="2.5" />
                <line x1="32" y1="42" x2="22" y2="56" stroke="#a1a1aa" strokeWidth="2.5" />
                <line x1="32" y1="42" x2="42" y2="56" stroke="#a1a1aa" strokeWidth="2.5" />
              </svg>
              <span className="text-[10px] font-mono tracking-widest text-zinc-600 uppercase">Add .gif to activate</span>
            </div>
          </div>
        )}
        
        {/* Overlay badges */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className={`${zone.bg} ${zone.accent} px-2 py-0.5 rounded text-[9px] font-mono tracking-widest border ${zone.border} backdrop-blur-sm`}>
            {zone.label}
          </span>
          {exercise.isDaily && (
            <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[9px] font-mono tracking-widest border border-emerald-500/30 backdrop-blur-sm">
              DAILY
            </span>
          )}
        </div>
        <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-0.5 rounded text-[9px] font-mono tracking-widest text-zinc-400 border border-zinc-800 backdrop-blur-sm">
          FORM LOOP
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="text-sm font-bold text-zinc-100 leading-tight">{exercise.exerciseName}</h4>
            <p className={`text-[11px] ${zone.accent} font-mono uppercase mt-0.5 tracking-wider`}>{exercise.targetMuscle}</p>
          </div>
          <div className="text-right flex-shrink-0 ml-3">
            <div className="text-xs font-mono text-zinc-400">{exercise.defaultSets} × {exercise.defaultReps}</div>
            <div className="text-[10px] font-mono text-zinc-600 mt-0.5">{exercise.equipmentUsed}</div>
          </div>
        </div>

        {/* Execution Guide */}
        <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/50">
          <span className="text-[10px] font-bold text-zinc-500 block font-mono mb-1 tracking-wider">EXECUTION ARCHETYPE:</span>
          <p className="text-xs text-zinc-300 leading-relaxed">{exercise.executionGuide}</p>
        </div>

        {/* Log Button */}
        {onLog && (
          <button
            onClick={() => onLog(exercise.exerciseName)}
            className="w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 text-xs font-mono text-zinc-300 hover:text-zinc-100 tracking-widest uppercase transition-all duration-200"
          >
            LOG THIS EXERCISE
          </button>
        )}
      </div>
    </div>
  );
}
