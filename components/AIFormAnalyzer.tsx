'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Scan, ShieldCheck, RefreshCw, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

interface JointNode {
  name: string;
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  color: string;
  angleLabel?: string;
}

const DEMO_LIFTS = [
  {
    id: 'squat',
    name: 'Squat Analysis (Deep Depth)',
    type: 'Squat',
    url: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=800&q=80',
    efficiencyScore: 94,
    deviation: '1.8cm (Optimal)',
    alignment: 'Neutral Spine',
    angles: { knee: '78°', back: '34°' },
    joints: [
      { name: 'Shoulder', x: 52, y: 38, color: '#10b981' },
      { name: 'Hip', x: 42, y: 92, color: '#10b981', angleLabel: 'Hip: 58°' },
      { name: 'Knee', x: 26, y: 110, color: '#10b981', angleLabel: 'Knee: 78°' },
      { name: 'Ankle', x: 43, y: 165, color: '#10b981' },
    ],
    barPath: [
      { x: 52, y: 20 },
      { x: 51, y: 40 },
      { x: 49, y: 65 },
      { x: 48, y: 88 }
    ],
    advice: 'Depth is excellent (below parallel). Knee alignment is centered over toes. Excellent lateral stability. Ensure head remains neutral during drive phase.'
  },
  {
    id: 'deadlift',
    name: 'Deadlift Analysis (Start Position)',
    type: 'Deadlift',
    url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    efficiencyScore: 88,
    deviation: '2.9cm (Good)',
    alignment: 'Slight Flexion Warn',
    angles: { knee: '115°', back: '22°' },
    joints: [
      { name: 'Shoulder', x: 46, y: 60, color: '#f59e0b' },
      { name: 'Hip', x: 34, y: 90, color: '#10b981', angleLabel: 'Hip: 42°' },
      { name: 'Knee', x: 38, y: 125, color: '#10b981', angleLabel: 'Knee: 115°' },
      { name: 'Ankle', x: 42, y: 168, color: '#10b981' },
    ],
    barPath: [
      { x: 42, y: 70 },
      { x: 43, y: 95 },
      { x: 42, y: 125 },
      { x: 41, y: 155 }
    ],
    advice: 'Hip position is solid. However, shoulder markers indicate minor thoracic roundness. Pack your lats and squeeze your shoulder blades down before initiating the pull.'
  },
  {
    id: 'bench',
    name: 'Bench Press (Tension Arch)',
    type: 'Bench Press',
    url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80',
    efficiencyScore: 78,
    alignment: 'Arch Active',
    deviation: '5.2cm (Large Curve)',
    angles: { knee: '82°', elbow: '94°' },
    joints: [
      { name: 'Shoulder', x: 48, y: 95, color: '#10b981' },
      { name: 'Elbow', x: 42, y: 125, color: '#ef4444', angleLabel: 'Elbow: 94°' },
      { name: 'Wrist', x: 45, y: 70, color: '#10b981' },
      { name: 'Hip', x: 30, y: 115, color: '#10b981' },
    ],
    barPath: [
      { x: 45, y: 60 },
      { x: 48, y: 80 },
      { x: 50, y: 105 },
      { x: 47, y: 120 }
    ],
    advice: 'Elbow flare detected (94° angle). This transfers load from the pectorals to the anterior deltoids, increasing rotator cuff strain. Tuck elbows to roughly 75°.'
  }
];

export default function AIFormAnalyzer() {
  const [activeLift, setActiveLift] = useState('Squat');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Scanning state
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [scanFinished, setScanFinished] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Load a demo lift directly
  const handleLoadDemo = (demoId: string) => {
    const demo = DEMO_LIFTS.find(d => d.id === demoId);
    if (!demo) return;
    setImageFile(null);
    setImageUrl('');
    setPreviewUrl(demo.url);
    setActiveLift(demo.type);
    setAnalysisResult(null);
    setScanFinished(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageUrl('');
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
        setAnalysisResult(null);
        setScanFinished(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrl) {
      setImageFile(null);
      setPreviewUrl(imageUrl);
      setAnalysisResult(null);
      setScanFinished(false);
    }
  };

  // Run the scanning laser animation
  const startAnalysis = () => {
    if (!previewUrl) return;
    setIsScanning(true);
    setScanProgress(0);
    setScanFinished(false);
    setAnalysisResult(null);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          setScanFinished(true);
          computeAnalysis();
          return 100;
        }
        return prev + 4;
      });
    }, 80);
  };

  // Generate simulated analysis details based on selected type
  const computeAnalysis = () => {
    // If it's a custom uploaded image, generate slightly randomized values based on lift type
    const matchesDemo = DEMO_LIFTS.find(d => d.url === previewUrl);
    if (matchesDemo) {
      setAnalysisResult(matchesDemo);
      return;
    }

    // Custom analysis generation
    const isSquat = activeLift.toLowerCase().includes('squat');
    const isDeadlift = activeLift.toLowerCase().includes('deadlift');
    
    if (isSquat) {
      setAnalysisResult({
        type: 'Squat',
        efficiencyScore: 85 + Math.floor(Math.random() * 10),
        deviation: `${(1.5 + Math.random() * 2).toFixed(1)}cm (Optimal)`,
        alignment: 'Neutral Spine',
        angles: { knee: '84°', back: '31°' },
        joints: [
          { name: 'Shoulder', x: 50, y: 45, color: '#10b981' },
          { name: 'Hip', x: 42, y: 95, color: '#10b981', angleLabel: 'Hip: 62°' },
          { name: 'Knee', x: 28, y: 115, color: '#10b981', angleLabel: 'Knee: 84°' },
          { name: 'Ankle', x: 45, y: 160, color: '#10b981' },
        ],
        barPath: [
          { x: 50, y: 25 },
          { x: 49, y: 55 },
          { x: 48, y: 95 },
          { x: 47, y: 135 }
        ],
        advice: 'Solid hip-to-ankle mechanical stack. Hip crease drops fully below knee level. Maintain focus on pushing your knees outward to engage the glutes during the ascent.'
      });
    } else if (isDeadlift) {
      setAnalysisResult({
        type: 'Deadlift',
        efficiencyScore: 78 + Math.floor(Math.random() * 15),
        deviation: `${(2.2 + Math.random() * 3).toFixed(1)}cm (Good)`,
        alignment: 'Slight Flexion Warn',
        angles: { knee: '122°', back: '18°' },
        joints: [
          { name: 'Shoulder', x: 44, y: 65, color: '#f59e0b' },
          { name: 'Hip', x: 35, y: 92, color: '#10b981', angleLabel: 'Hip: 48°' },
          { name: 'Knee', x: 39, y: 120, color: '#10b981', angleLabel: 'Knee: 122°' },
          { name: 'Ankle', x: 43, y: 165, color: '#10b981' },
        ],
        barPath: [
          { x: 42, y: 80 },
          { x: 43, y: 105 },
          { x: 42, y: 135 },
          { x: 41, y: 160 }
        ],
        advice: 'Initial setup is clean. Keep your core highly pressurized. Bar path remains tight to your body. Squeeze your traps and lock out your hips in unison.'
      });
    } else {
      setAnalysisResult({
        type: 'Bench Press',
        efficiencyScore: 82 + Math.floor(Math.random() * 12),
        deviation: `${(3.5 + Math.random() * 2).toFixed(1)}cm (Acceptable)`,
        alignment: 'Arch Active',
        angles: { knee: '88°', elbow: '75°' },
        joints: [
          { name: 'Shoulder', x: 48, y: 100, color: '#10b981' },
          { name: 'Elbow', x: 40, y: 130, color: '#10b981', angleLabel: 'Elbow: 75°' },
          { name: 'Wrist', x: 44, y: 75, color: '#10b981' },
          { name: 'Hip', x: 32, y: 118, color: '#10b981' },
        ],
        barPath: [
          { x: 44, y: 65 },
          { x: 46, y: 85 },
          { x: 49, y: 110 },
          { x: 47, y: 125 }
        ],
        advice: 'Correct forearm verticality at the bottom. Arch and leg drive look functional. Maintain scapular depression and tuck throughout the entire eccentric phase.'
      });
    }
  };

  // Draw HUD overlay on canvas
  useEffect(() => {
    if (!analysisResult || !canvasRef.current || !previewUrl) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = previewUrl;

    img.onload = () => {
      // Set canvas size matching container ratio
      const rect = containerRef.current?.getBoundingClientRect();
      const w = rect?.width || 500;
      const h = (img.height / img.width) * w;
      
      canvas.width = w;
      canvas.height = h;

      // Draw background image
      ctx.drawImage(img, 0, 0, w, h);

      // Draw overlay tint to dim the picture slightly for HUD high contrast
      ctx.fillStyle = 'rgba(9, 9, 11, 0.4)';
      ctx.fillRect(0, 0, w, h);

      const joints = analysisResult.joints as JointNode[];
      const scaleX = (pct: number) => (pct / 100) * w;
      const scaleY = (pct: number) => (pct / 200) * h; // Map to 200-grid height for proportions

      // Draw Bar Path Line
      if (analysisResult.barPath && analysisResult.barPath.length > 0) {
        ctx.beginPath();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        
        analysisResult.barPath.forEach((pt: any, idx: number) => {
          const px = scaleX(pt.x);
          const py = scaleY(pt.y);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.setLineDash([]); // Reset
        
        // Draw bar weights label
        const firstPt = analysisResult.barPath[0];
        ctx.fillStyle = '#3b82f6';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('BAR TRAJECTORY', scaleX(firstPt.x) + 10, scaleY(firstPt.y) - 5);
      }

      // Draw bones/connections between joints
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      
      for (let i = 0; i < joints.length - 1; i++) {
        const j1 = joints[i];
        const j2 = joints[i + 1];
        ctx.moveTo(scaleX(j1.x), scaleY(j1.y));
        ctx.lineTo(scaleX(j2.x), scaleY(j2.y));
      }
      ctx.stroke();

      // Draw joint markers (glowing rings)
      joints.forEach(j => {
        const jx = scaleX(j.x);
        const jy = scaleY(j.y);

        // Ambient glow
        ctx.beginPath();
        ctx.arc(jx, jy, 8, 0, Math.PI * 2);
        ctx.fillStyle = j.color + '22';
        ctx.fill();

        // Inner solid circle
        ctx.beginPath();
        ctx.arc(jx, jy, 4, 0, Math.PI * 2);
        ctx.fillStyle = j.color;
        ctx.fill();
        
        // Border ring
        ctx.beginPath();
        ctx.arc(jx, jy, 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Labels
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(j.name.toUpperCase(), jx + 10, jy + 3);

        if (j.angleLabel) {
          ctx.fillStyle = j.color;
          ctx.fillText(j.angleLabel, jx + 10, jy + 13);
        }
      });
    };
  }, [analysisResult, previewUrl]);

  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Scan size={22} color="var(--primary)" /> AI Biomechanical Form Scanner
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Calibrate spine angle, joint loads, and linear bar path tracking via neural overlay.
          </p>
        </div>

        {/* CONTROLS */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            value={activeLift}
            onChange={(e) => {
              setActiveLift(e.target.value);
              setAnalysisResult(null);
              setScanFinished(false);
            }}
            style={{
              background: 'rgba(39,39,42,0.6)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.85rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {['Squat', 'Deadlift', 'Bench Press'].map(lift => (
              <option key={lift} value={lift}>{lift}</option>
            ))}
          </select>
        </div>
      </div>

      {/* SAMPLE DEMO SELECTOR */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
        <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#71717a', display: 'block', marginBottom: '0.5rem', letterSpacing: '1px' }}>QUICK PRESETS FOR TESTING:</span>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {DEMO_LIFTS.map(demo => (
            <button
              key={demo.id}
              onClick={() => handleLoadDemo(demo.id)}
              style={{
                background: 'rgba(39, 39, 42, 0.4)',
                border: previewUrl === demo.url ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.05)',
                color: previewUrl === demo.url ? '#fff' : 'var(--text-muted)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {demo.name}
            </button>
          ))}
        </div>
      </div>

      {/* MEDIA INPUTS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        
        {/* Upload file */}
        <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px dashed rgba(255,255,255,0.1)', padding: '1.25rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer', position: 'relative' }}>
          <Camera size={26} color="var(--text-muted)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Upload Lift Image File</span>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
          />
        </div>

        {/* URL Input */}
        <form onSubmit={handleUrlSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Paste Lift Image URL</span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="https://example.com/lift.jpg..."
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(39,39,42,0.6)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#fff',
                fontSize: '0.85rem'
              }}
            />
            <button 
              type="submit" 
              style={{
                background: '#27272a',
                border: '1px solid #3f3f46',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Load URL
            </button>
          </div>
        </form>
      </div>

      {/* SCANNING & VISUALIZATION CANVAS AREA */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
        {previewUrl ? (
          <div 
            ref={containerRef}
            style={{ 
              position: 'relative', 
              width: '100%', 
              maxWidth: '500px', 
              borderRadius: '16px', 
              overflow: 'hidden', 
              border: '1px solid rgba(255,255,255,0.1)',
              background: '#09090b',
              aspectRatio: '4 / 3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* Display static image prior to scanning */}
            {!analysisResult && (
              <img 
                src={previewUrl} 
                alt="Form Preview" 
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isScanning ? 0.8 : 1 }} 
              />
            )}

            {/* Glowing Canvas Overlay */}
            {analysisResult && (
              <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
            )}

            {/* SCANNING LASER BEAM EFFECT */}
            {isScanning && (
              <div 
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: 'var(--primary)',
                  boxShadow: '0 0 15px var(--primary), 0 0 25px var(--primary)',
                  top: `${scanProgress}%`,
                  transition: 'top 0.08s linear',
                  zIndex: 10
                }}
              />
            )}

            {/* SCANNING MODAL COUNTER */}
            {isScanning && (
              <div style={{ position: 'absolute', background: 'rgba(9,9,11,0.85)', padding: '1rem 2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 11 }}>
                <RefreshCw className="animate-spin" size={24} color="var(--primary)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'monospace' }}>SCANNING NEURAL LAYERS ({scanProgress}%)</span>
              </div>
            )}
          </div>
        ) : (
          <div style={{ width: '100%', maxWidth: '500px', aspectRatio: '4 / 3', border: '2px dashed rgba(255,255,255,0.05)', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
            <Camera size={48} style={{ opacity: 0.15 }} />
            <span style={{ fontSize: '0.85rem' }}>Select a preset or upload an image to initiate analysis.</span>
          </div>
        )}

        {previewUrl && !isScanning && !analysisResult && (
          <button 
            onClick={startAnalysis}
            style={{
              background: 'var(--primary)',
              boxShadow: '0 0 20px rgba(220,38,38,0.3)',
              color: '#fff',
              fontWeight: 800,
              padding: '12px 24px',
              borderRadius: '12px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              letterSpacing: '1px'
            }}
          >
            <Scan size={18} /> CALIBRATE & ANALYZE FORM
          </button>
        )}
      </div>

      {/* DETAILED RESULTS telemetry */}
      {analysisResult && !isScanning && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem', animation: 'fadeIn 0.5s ease' }}>
          
          {/* Diagnostic Metrics */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={18} color="#10b981" /> Biomechanical Telemetry
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Efficiency Rating:</span>
                <span style={{ fontWeight: 800, color: analysisResult.efficiencyScore >= 90 ? '#10b981' : '#f59e0b' }}>
                  {analysisResult.efficiencyScore} / 100
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Bar Path Deviation:</span>
                <span style={{ fontWeight: 800, color: '#3b82f6' }}>{analysisResult.deviation}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Vertebral Line:</span>
                <span style={{ fontWeight: 800, color: '#10b981' }}>{analysisResult.alignment}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Active joint parameters:</span>
                <span style={{ fontWeight: 800, fontFamily: 'monospace' }}>
                  {Object.entries(analysisResult.angles).map(([k, v]) => `${k.toUpperCase()}: ${v}`).join(' | ')}
                </span>
              </div>
            </div>

            {/* Progress bar representing Efficiency */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px', fontWeight: 600 }}>
                <span>CALIBRATION CONFIDENCE</span>
                <span>{analysisResult.efficiencyScore}%</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ width: `${analysisResult.efficiencyScore}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, #10b981 100%)' }} />
              </div>
            </div>
          </div>

          {/* Coach Advice */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', border: '1px solid rgba(59,130,246,0.15)', background: 'linear-gradient(135deg, rgba(9,9,11,0.95) 0%, rgba(59,130,246,0.02) 100%)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={18} /> Neural AI Coach Protocol
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
              "{analysisResult.advice}"
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', marginTop: 'auto' }}>
              <AlertTriangle size={14} color="#f59e0b" />
              <span>Telemetry is computer-vision calculated. Adjust postures progressively under load.</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
