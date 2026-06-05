'use client';

import React, { useMemo } from 'react';
import { Trophy, Swords, Medal, Target, Award, Sparkles, Flame } from 'lucide-react';

interface LeaderboardProps {
  userVolume: number;
}

export default function GlobalYardLeaderboard({ userVolume }: LeaderboardProps) {
  // Competitors baseline stats
  const baseCompetitors = [
    { name: 'Larry Wheels', volume: 14000, avatar: 'LW', color: '#3b82f6', bio: 'Insane volume. Always pushing boundaries.' },
    { name: 'CBum', volume: 12500, avatar: 'CB', color: '#10b981', bio: 'Classic symmetry. Perfect intensity protocol.' },
    { name: 'The Rock', volume: 9800, avatar: 'TR', color: '#fbbf24', bio: 'Iron Paradise master. Consistency king.' },
    { name: 'Ayush (Creator)', volume: 8400, avatar: 'AM', color: '#8b5cf6', bio: 'Code & Iron. Coding by day, lifting by night.' },
  ];

  // Dynamic ranking calculation
  const standings = useMemo(() => {
    const list = [
      { name: 'You (Tribal Chief)', volume: userVolume, avatar: '👑', color: 'var(--primary)', bio: 'Defending the Yard.', isUser: true },
      ...baseCompetitors.map(c => ({ ...c, isUser: false }))
    ];

    // If User volume > 10000, they bypass and claim 1st place. 
    // Otherwise, sorted strictly by volume.
    return list.sort((a, b) => {
      if (a.isUser && a.volume >= 10000) return -1;
      if (b.isUser && b.volume >= 10000) return 1;
      return b.volume - a.volume;
    });
  }, [userVolume]);

  const userRank = standings.findIndex(item => item.isUser) + 1;
  const isYardRuler = userVolume >= 10000 || userRank === 1;

  // Podium layout: 2nd place (index 1) | 1st place (index 0) | 3rd place (index 2)
  const podiumList = [
    standings[1] || { name: 'Empty', volume: 0, avatar: '-', color: '#71717a' },
    standings[0] || { name: 'Empty', volume: 0, avatar: '-', color: '#71717a' },
    standings[2] || { name: 'Empty', volume: 0, avatar: '-', color: '#71717a' },
  ];

  return (
    <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', background: 'rgba(24, 24, 27, 0.45)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1.25rem' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Swords size={22} color="var(--primary)" /> Global Yard Leaderboard
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Compare your daily training volume directly with AI legends and creators in the Global Arena.
          </p>
        </div>
        {isYardRuler && (
          <div style={{ background: 'rgba(251, 191, 36, 0.08)', border: '1px solid rgba(251, 191, 36, 0.3)', color: '#fbbf24', padding: '6px 12px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px', animation: 'pulseStreak 2s infinite' }}>
            <Award size={16} /> YARD RULER UNLOCKED
          </div>
        )}
      </div>

      {/* VISUAL 3D PODIUM */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: '220px', gap: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem', marginTop: '1rem' }}>
        
        {/* 2nd Place Pedestal */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #9ca3af 0%, #4b5563 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.8rem', color: '#fff', border: '2px solid #9ca3af', boxShadow: '0 0 10px rgba(156,163,175,0.2)', marginBottom: '0.5rem' }}>
            {podiumList[0].avatar}
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e4e4e7', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '90px', textAlign: 'center' }}>
            {podiumList[0].name}
          </span>
          <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#9ca3af', fontWeight: 700, marginBottom: '0.5rem' }}>
            {podiumList[0].volume.toLocaleString()} kg
          </span>
          {/* Pedestal */}
          <div style={{ width: '100%', height: '70px', background: 'linear-gradient(180deg, rgba(156,163,175,0.2) 0%, rgba(156,163,175,0.02) 100%)', border: '1px solid rgba(156,163,175,0.3)', borderBottom: 'none', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontWeight: 900, fontSize: '1.5rem' }}>
            2
          </div>
        </div>

        {/* 1st Place Pedestal (Gold - Center) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '110px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', color: '#fbbf24', animation: 'bounce 2s infinite' }}>
              👑
            </div>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1rem', color: '#fff', border: '2px solid #fbbf24', boxShadow: '0 0 20px rgba(251,191,36,0.4)', marginBottom: '0.5rem' }}>
              {podiumList[1].avatar}
            </div>
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '100px', textAlign: 'center' }}>
            {podiumList[1].name}
          </span>
          <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#fbbf24', fontWeight: 900, marginBottom: '0.5rem' }}>
            {podiumList[1].volume.toLocaleString()} kg
          </span>
          {/* Pedestal */}
          <div style={{ width: '100%', height: '100px', background: 'linear-gradient(180deg, rgba(251,191,36,0.25) 0%, rgba(251,191,36,0.02) 100%)', border: '1px solid rgba(251,191,36,0.4)', borderBottom: 'none', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', fontWeight: 900, fontSize: '2rem', boxShadow: '0 0 15px rgba(251,191,36,0.1)' }}>
            1
          </div>
        </div>

        {/* 3rd Place Pedestal */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #b45309 0%, #78350f 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.8rem', color: '#fff', border: '2px solid #b45309', boxShadow: '0 0 10px rgba(180,83,9,0.2)', marginBottom: '0.5rem' }}>
            {podiumList[2].avatar}
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e4e4e7', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '90px', textAlign: 'center' }}>
            {podiumList[2].name}
          </span>
          <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#b45309', fontWeight: 700, marginBottom: '0.5rem' }}>
            {podiumList[2].volume.toLocaleString()} kg
          </span>
          {/* Pedestal */}
          <div style={{ width: '100%', height: '50px', background: 'linear-gradient(180deg, rgba(180,83,9,0.15) 0%, rgba(180,83,9,0.02) 100%)', border: '1px solid rgba(180,83,9,0.3)', borderBottom: 'none', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b45309', fontWeight: 900, fontSize: '1.25rem' }}>
            3
          </div>
        </div>

      </div>

      {/* SCOREBOARD STANDINGS LIST */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#71717a', letterSpacing: '1px' }}>ALL STANDINGS</span>

        {standings.map((competitor, idx) => (
          <div 
            key={competitor.name}
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              padding: '1rem', 
              background: competitor.isUser ? 'rgba(220,38,38,0.05)' : 'rgba(9, 9, 11, 0.4)', 
              border: competitor.isUser ? '1px solid rgba(220,38,38,0.2)' : '1px solid rgba(255,255,255,0.03)',
              borderRadius: '12px',
              transition: 'transform 0.2s',
              transform: competitor.isUser ? 'scale(1.01)' : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Rank index badge */}
              <span style={{ width: '24px', fontSize: '0.85rem', fontFamily: 'monospace', fontWeight: 900, color: idx === 0 ? '#fbbf24' : idx === 1 ? '#9ca3af' : idx === 2 ? '#b45309' : '#52525b' }}>
                #{idx + 1}
              </span>
              
              {/* Avatar circle */}
              <div 
                style={{ 
                  width: '36px', height: '36px', borderRadius: '50%', 
                  background: competitor.color || 'linear-gradient(135deg, #18181b 0%, #27272a 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 900, fontSize: '0.85rem', color: '#fff',
                  border: competitor.isUser ? '2px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)'
                }}
              >
                {competitor.avatar}
              </div>

              <div>
                <h4 style={{ fontWeight: 800, fontSize: '0.9rem', color: competitor.isUser ? '#fff' : '#e4e4e7', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {competitor.name}
                  {competitor.isUser && <span style={{ fontSize: '0.65rem', background: 'var(--primary)', color: '#fff', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>CHIEF</span>}
                </h4>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{competitor.bio}</p>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ display: 'block', fontSize: '1.1rem', fontWeight: 900, fontFamily: 'monospace', color: idx === 0 ? '#fbbf24' : competitor.isUser ? 'var(--primary)' : '#fafafa' }}>
                {competitor.volume.toLocaleString()} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>kg</span>
              </span>
              <span style={{ fontSize: '0.6rem', color: '#52525b', fontFamily: 'monospace' }}>DAILY VOLUME</span>
            </div>

          </div>
        ))}
      </div>

      {/* YARD RULER CALL TO ACTION */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'rgba(251,191,36,0.03)', border: '1px solid rgba(251,191,36,0.1)', padding: '1rem', borderRadius: '10px' }}>
        <Sparkles size={20} color="#fbbf24" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: '0.72rem', color: '#fbbf24', lineHeight: 1.4 }}>
          {isYardRuler 
            ? '🏆 God Mode Active: You have achieved Yard Ruler status! Larry Wheels, CBum, and the Rock acknowledge your supreme tonnage output.'
            : `⚡ Yard Ruler Target: Log 10,000kg of daily workout volume to immediately claim the #1 spot on the podium and unlock the Yard Ruler achievement.`}
        </p>
      </div>

    </div>
  );
}
