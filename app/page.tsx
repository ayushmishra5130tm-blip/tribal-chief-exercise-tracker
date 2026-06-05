"use client";

import { useState, useEffect, useMemo } from 'react';
import { 
  Activity, Dumbbell, Flame, History, Home, Plus, BookOpen, 
  Trash2, X, Timer, CheckCircle2, ChevronDown, Trophy, Medal,
  Play, Edit2, LayoutList, BellRing, Star, Target, Zap, MessageSquare, Send, Utensils, Sheet,
  Swords, Award, Camera, ShieldAlert, Mic, MicOff
} from 'lucide-react';
import { useChat } from '@ai-sdk/react';
import { supabase } from '@/utils/supabase/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { Exercise, Meal, RestrictionsList, HormoneOptimization } from '@/types';
import exercisesData from '@/data/exercises.json';
import dietData from '@/data/diet.json';
import restrictionsData from '@/data/restrictions.json';
import hormonesData from '@/data/hormones.json';
import { calculateAnabolicState } from '@/utils/anabolicEngine';
import VolumeEstimator from '@/components/VolumeEstimator';
import InteractiveMuscleHeatmap from '@/components/InteractiveMuscleHeatmap';
import AI1RMPredictor from '@/components/AI1RMPredictor';
import AIFormAnalyzer from '@/components/AIFormAnalyzer';
import HypertrophyFluidLab from '@/components/HypertrophyFluidLab';
import AnabolicSleepWave from '@/components/AnabolicSleepWave';
import DailyReadinessIndex from '@/components/DailyReadinessIndex';
import GlobalYardLeaderboard from '@/components/GlobalYardLeaderboard';

export default function HomeDashboard() {
  const [exercises, setExercises] = useState<any[]>([]);
  const [library, setLibrary] = useState<any[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal & Tab States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeFilter, setActiveFilter] = useState('All');
  const [toast, setToast] = useState(null);
  const [expandedExerciseId, setExpandedExerciseId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    sets: '',
    reps: '',
    weight: '',
    duration: ''
  });

  // 🧪 Advanced Dynamic Features State
  const [readinessScore, setReadinessScore] = useState<number | null>(null);
  const [rivalsSubTab, setRivalsSubTab] = useState('duels');
  const [isListening, setIsListening] = useState(false);
  const [voiceCommandError, setVoiceCommandError] = useState<string | null>(null);
  const [voiceInputFallbackOpen, setVoiceInputFallbackOpen] = useState(false);
  const [voiceFallbackText, setVoiceFallbackText] = useState('');

  // ⚔️ Rivals & 1v1 Arena State
  const [rivals, setRivals] = useState<any[]>([
    { name: 'CBum', volumeToday: 4200, consistency: 80, bio: 'Is that all you got, Chief?' },
    { name: 'The Rock', volumeToday: 6500, consistency: 95, bio: 'Focus! Clang and Clank!' }
  ]);
  const [selectedRival, setSelectedRival] = useState('CBum');
  const [rivalUsernameInput, setRivalUsernameInput] = useState('');
  const [challengeType, setChallengeType] = useState('volume'); // 'volume' | 'consistency'

  // 🛡️ RPG Skill Tree State
  const [skillPoints, setSkillPoints] = useState(250); // Start with 250 SP
  const [unlockedSkills, setUnlockedSkills] = useState<string[]>([]);

  useEffect(() => {
    // Load rivals
    const savedRivals = localStorage.getItem('otc_rivals');
    if (savedRivals) {
      try {
        setRivals(JSON.parse(savedRivals));
      } catch (e) {}
    }
    const savedActiveRival = localStorage.getItem('otc_selected_rival');
    if (savedActiveRival) setSelectedRival(savedActiveRival);

    // Load RPG state
    const savedSP = localStorage.getItem('otc_sp');
    if (savedSP) setSkillPoints(Number(savedSP));
    const savedSkills = localStorage.getItem('otc_skills');
    if (savedSkills) {
      try {
        setUnlockedSkills(JSON.parse(savedSkills));
      } catch (e) {}
    }
  }, []);

  // Load Daily Readiness score and listen to updates
  useEffect(() => {
    const savedDRI = localStorage.getItem('otc_dri_v1');
    if (savedDRI) {
      try {
        const parsed = JSON.parse(savedDRI);
        if (parsed.date === new Date().toDateString()) {
          setReadinessScore(parsed.score);
        }
      } catch (e) {}
    }

    const handleDriUpdate = () => {
      const saved = localStorage.getItem('otc_dri_v1');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.date === new Date().toDateString()) {
            setReadinessScore(parsed.score);
          } else {
            setReadinessScore(null);
          }
        } catch (e) {}
      }
    };

    window.addEventListener('otc_dri_updated', handleDriUpdate);
    return () => {
      window.removeEventListener('otc_dri_updated', handleDriUpdate);
    };
  }, []);

  // Auto-populate workout drawer sets/reps/weight and apply deload if readiness is low (<70%)
  useEffect(() => {
    if (!formData.name || editingExercise) return;
    
    const last = exercises.find(ex => ex.name === formData.name);
    if (last) {
      let targetWeight = last.weight;
      if (readinessScore !== null && readinessScore < 70) {
        targetWeight = Math.round(last.weight * 0.9 * 2) / 2;
      }
      setFormData(prev => ({
        ...prev,
        sets: String(last.sets || 3),
        reps: String(last.reps || 10),
        weight: String(targetWeight),
        duration: String(last.duration || 0)
      }));
    } else {
      const foundInJson = exercisesData.find(ex => ex.exerciseName === formData.name);
      if (foundInJson) {
        let defWeight = 10;
        const eqMatch = foundInJson.equipmentUsed.match(/(\d+)kg/);
        if (eqMatch) defWeight = parseInt(eqMatch[1]);
        
        let targetWeight = defWeight;
        if (readinessScore !== null && readinessScore < 70) {
          targetWeight = Math.round(defWeight * 0.9 * 2) / 2;
        }

        setFormData(prev => ({
          ...prev,
          sets: String(foundInJson.defaultSets || 3),
          reps: String(parseInt(foundInJson.defaultReps) || 10),
          weight: String(targetWeight),
          duration: '0'
        }));
      }
    }
  }, [formData.name, readinessScore, exercises, editingExercise]);

  // Voice command logger processor
  const processVoiceCommand = async (command: string) => {
    const match = command.trim().match(/^log\s+(.+?)\s+(\d+(?:\.\d+)?)\s*(?:kilos|kilograms|kg|lbs|pounds)?\s+(?:for\s+)?(\d+)\s*(?:reps|repetitions)?$/i);
    
    if (match) {
      const rawName = match[1].trim();
      const parsedWeight = parseFloat(match[2]);
      const parsedReps = parseInt(match[3]);
      
      let exerciseName = rawName;
      const foundEx = library.find(ex => ex.name.toLowerCase() === rawName.toLowerCase() || ex.name.toLowerCase().includes(rawName.toLowerCase()));
      if (foundEx) {
        exerciseName = foundEx.name;
      }
      
      const newEx = {
        name: exerciseName,
        sets: 1,
        reps: parsedReps,
        weight: parsedWeight,
        duration: 0
      };
      
      const { data, error } = await supabase.from('exercises').insert([newEx]).select();
      if (!error && data) {
        setExercises([data[0], ...exercises]);
        awardSkillPoints(10, `Voice Logged ${exerciseName}`);
        startRest(90);

        if ('speechSynthesis' in window) {
          const textToSpeak = `Logged 1 set of ${exerciseName} at ${parsedWeight} kilograms for ${parsedReps} reps, Chief.`;
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          window.speechSynthesis.speak(utterance);
        }
        showToast(`Logged ${exerciseName}: ${parsedWeight}kg x ${parsedReps} reps.`);
      } else {
        showToast("Voice logging failed to save.");
      }
    } else {
      showToast(`Command not parsed: "${command}". Use: 'log [exercise] [weight] kilos [reps] reps'`);
    }
  };

  const startListening = () => {
    setVoiceCommandError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceInputFallbackOpen(true);
      showToast("Web Speech API not supported. Falling back to Console.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      showToast("Listening... Say e.g. 'log squats 100 kilos 5 reps'");
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      setIsListening(false);
      setVoiceCommandError(event.error);
      setVoiceInputFallbackOpen(true);
      showToast(`Speech error: ${event.error}. Opening Console.`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      processVoiceCommand(transcript);
    };

    recognition.start();
  };

  const awardSkillPoints = (amount: number, reason: string) => {
    setSkillPoints(prev => {
      const next = prev + amount;
      localStorage.setItem('otc_sp', String(next));
      return next;
    });
    showToast(`${reason}! +${amount} SP`);
  };

  const purchaseSkill = (skillId: string, cost: number, skillName: string) => {
    if (skillPoints < cost) {
      showToast(`Insufficient Skill Points! Need ${cost} SP.`);
      return;
    }
    if (unlockedSkills.includes(skillId)) {
      showToast(`${skillName} is already unlocked!`);
      return;
    }
    const nextSkills = [...unlockedSkills, skillId];
    setUnlockedSkills(nextSkills);
    setSkillPoints(prev => {
      const next = prev - cost;
      localStorage.setItem('otc_sp', String(next));
      return next;
    });
    localStorage.setItem('otc_skills', JSON.stringify(nextSkills));
    showToast(`Unlocked ${skillName}! Title updated.`);
  };

  const getTribalTitle = () => {
    if (unlockedSkills.includes('undisputed_chief')) return "Undisputed Tribal Chief";
    
    let prefix = "";
    let suffix = "";
    
    if (unlockedSkills.includes('titan_grip')) prefix = "Titan-Grip ";
    if (unlockedSkills.includes('iron_will')) prefix = "Indomitable " + prefix;
    
    if (unlockedSkills.includes('neuro_drive')) suffix = " (Neuro-Link)";
    if (unlockedSkills.includes('apex_core')) suffix += " [Apex Mode]";
    
    return prefix + "Tribal Chief" + suffix;
  };

  const handleAddRival = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rivalUsernameInput.trim()) return;
    const name = rivalUsernameInput.trim();
    if (rivals.some(r => r.name.toLowerCase() === name.toLowerCase())) {
      showToast(`Rival ${name} is already in the arena!`);
      return;
    }
    const newRival = {
      name,
      volumeToday: Math.floor(2500 + Math.random() * 4000),
      consistency: Math.floor(60 + Math.random() * 38),
      bio: `Acknowledge me? Let's go!`
    };
    const nextRivals = [...rivals, newRival];
    setRivals(nextRivals);
    setSelectedRival(name);
    localStorage.setItem('otc_rivals', JSON.stringify(nextRivals));
    localStorage.setItem('otc_selected_rival', name);
    setRivalUsernameInput('');
    showToast(`Challenged ${name} to a 1v1 Duel!`);
  };

  const handleRemoveRival = (name: string) => {
    const nextRivals = rivals.filter(r => r.name !== name);
    setRivals(nextRivals);
    localStorage.setItem('otc_rivals', JSON.stringify(nextRivals));
    if (selectedRival === name && nextRivals.length > 0) {
      setSelectedRival(nextRivals[0].name);
      localStorage.setItem('otc_selected_rival', nextRivals[0].name);
    }
    showToast(`Removed rival ${name}.`);
  };

  // Theme Customizer State
  const [themeBgUrl, setThemeBgUrl] = useState('');
  const [themeTintColor, setThemeTintColor] = useState('#000000');
  const [themeTintOpacity, setThemeTintOpacity] = useState(0.7);
  const [themeBlur, setThemeBlur] = useState(5);
  const [themeAccentColor, setThemeAccentColor] = useState('#dc2626');
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  useEffect(() => {
    // Load saved theme on mount (using v2 to invalidate old roman cache)
    const saved = localStorage.getItem('otc_theme_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.bgUrl !== undefined) setThemeBgUrl(parsed.bgUrl);
        if (parsed.tintColor !== undefined) setThemeTintColor(parsed.tintColor);
        if (parsed.tintOpacity !== undefined) setThemeTintOpacity(parsed.tintOpacity);
        if (parsed.blur !== undefined) setThemeBlur(parsed.blur);
        if (parsed.accentColor !== undefined) setThemeAccentColor(parsed.accentColor);
      } catch (e) {}
    }
  }, []);

  const saveTheme = (newTheme: any) => {
    const nextTheme = { bgUrl: themeBgUrl, tintColor: themeTintColor, tintOpacity: themeTintOpacity, blur: themeBlur, accentColor: themeAccentColor, ...newTheme };
    if (newTheme.bgUrl !== undefined) setThemeBgUrl(newTheme.bgUrl);
    if (newTheme.tintColor !== undefined) setThemeTintColor(newTheme.tintColor);
    if (newTheme.tintOpacity !== undefined) setThemeTintOpacity(newTheme.tintOpacity);
    if (newTheme.blur !== undefined) setThemeBlur(newTheme.blur);
    if (newTheme.accentColor !== undefined) setThemeAccentColor(newTheme.accentColor);
    localStorage.setItem('otc_theme_v2', JSON.stringify(nextTheme));
  };
  
  // Goal Tracking State
  const [goals, setGoals] = useState<any[]>([]);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalFormData, setGoalFormData] = useState<any>({ name: '', target_date: '' });

  // Anabolic Engine State
  const [sleepHours, setSleepHours] = useState(8);
  const [workoutDuration, setWorkoutDuration] = useState(55);
  const [nutrientWindowMet, setNutrientWindowMet] = useState(true);
  const [dailySectorsCleared, setDailySectorsCleared] = useState(5);
  const [dietViolated, setDietViolated] = useState(false);

  // Derived Score Logic
  const data = calculateAnabolicState({
    sleepHours,
    workoutDurationMinutes: workoutDuration,
    nutrientWindowMet,
    dailySectorsCleared,
    dietViolated
  });
  const strokeDashoffset = 251.2 - (251.2 * data.score) / 100;

  // Live Rest Timer State
  const [restTime, setRestTime] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restFinished, setRestFinished] = useState(false);

  // Gamified Workout State
  const [isGamifiedOverlayOpen, setIsGamifiedOverlayOpen] = useState(false);
  const [activeGamifiedRoutine, setActiveGamifiedRoutine] = useState<any>(null);
  const [gamifiedPhase, setGamifiedPhase] = useState('active'); // 'active' | 'rest'
  const [gamifiedRestTimer, setGamifiedRestTimer] = useState(60);
  const [cadencePhase, setCadencePhase] = useState('eccentric'); // 'eccentric' | 'concentric'
  const [gamifiedActiveTimer, setGamifiedActiveTimer] = useState(0);

  // AI Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { messages, input, handleInputChange: handleChatInputChange, handleSubmit: handleChatSubmit, isLoading: isChatLoading } = useChat() as any;

  useEffect(() => {
    fetchData();
  }, []);

  // Rest Timer Effect
  useEffect(() => {
    let interval: any;
    if (isResting && restTime > 0) {
      interval = setInterval(() => {
        setRestTime(prev => prev - 1);
      }, 1000);
    } else if (restTime === 0 && isResting) {
      setIsResting(false);
      setRestFinished(true);
    }
    return () => clearInterval(interval);
  }, [restTime, isResting]);

  // Gamified Engine Loop
  useEffect(() => {
    let timer: any;
    if (isGamifiedOverlayOpen) {
      timer = setInterval(() => {
        setGamifiedActiveTimer(prev => {
          const next = prev + 1;
          setWorkoutDuration(Math.floor(next / 60));
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isGamifiedOverlayOpen]);

  // Gamified Rest Phase Loop
  useEffect(() => {
    let restTimer: any;
    if (isGamifiedOverlayOpen && gamifiedPhase === 'rest' && gamifiedRestTimer > 0) {
      restTimer = setInterval(() => {
        setGamifiedRestTimer(prev => prev - 1);
      }, 1000);
    } else if (gamifiedPhase === 'rest' && gamifiedRestTimer <= 0) {
      setGamifiedPhase('active');
      setGamifiedRestTimer(60);
    }
    return () => clearInterval(restTimer);
  }, [isGamifiedOverlayOpen, gamifiedPhase, gamifiedRestTimer]);

  // Gamified Cadence Phase Loop
  useEffect(() => {
    let cadenceTimer: any;
    if (isGamifiedOverlayOpen && gamifiedPhase === 'active') {
      if (cadencePhase === 'eccentric') {
        cadenceTimer = setTimeout(() => {
          setCadencePhase('concentric');
        }, 3000); // 3 sec slow negative
      } else {
        cadenceTimer = setTimeout(() => {
          setCadencePhase('eccentric');
        }, 1000); // 1 sec explosive
      }
    }
    return () => clearTimeout(cadenceTimer);
  }, [isGamifiedOverlayOpen, gamifiedPhase, cadencePhase]);

  const getRoutineByDayIndex = (dayIndex: number, allExercises: any[]) => {
    const dailyRoutine = allExercises.filter(e => e.isDaily || e.zone === 'cranial_cervical' || e.zone === 'daily_arms_abs');
    
    const rotationIndex = dayIndex % 3;
    let dynamicRoutine: any[] = [];

    if (rotationIndex === 0) {
      dynamicRoutine = allExercises.filter(e => e.zone === 'upper_push');
    } else if (rotationIndex === 1) {
      dynamicRoutine = allExercises.filter(e => e.zone === 'upper_pull');
    } else if (rotationIndex === 2) {
      dynamicRoutine = allExercises.filter(e => e.zone === 'lower_body');
    }

    return [...dailyRoutine, ...dynamicRoutine];
  };

  const fetchData = async () => {
    setIsLoading(true);
    
    const { data: exData } = await supabase
      .from('exercises')
      .select('*')
      .order('created_at', { ascending: false });

    // Build Exercise Library from JSON
    const mappedLibrary = exercisesData.map((ex: any) => ({
      id: ex.id,
      name: ex.exerciseName,
      category: ex.zone.replace('_', ' ').toUpperCase(),
      description: `Target: ${ex.targetMuscle}. Equipment: ${ex.equipmentUsed}.`,
      steps: [ex.executionGuide]
    }));

    // Generate Dynamic 3-Day Loop Routine
    const dayIndex = Math.floor(Date.now() / 86400000);
    const todaysRoutineExercises = getRoutineByDayIndex(dayIndex, exercisesData);
    const dayName = (dayIndex % 3 === 0) ? 'Push Day' : (dayIndex % 3 === 1) ? 'Pull Day' : 'Legs Day';

    const dailyRoutineTemplate = {
      id: 'dynamic_daily',
      name: `Today's Protocol: ${dayName} + Daily Zone`,
      exercises: todaysRoutineExercises.map(e => `${e.exerciseName} - ${e.defaultSets}x${e.defaultReps}`)
    };

    const { data: goalData } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false });

    setExercises(exData || []);
    setLibrary(mappedLibrary);
    setGoals(goalData || []);
    setRoutines([dailyRoutineTemplate]);
    setIsLoading(false);
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGoalSubmit = async (e: any) => {
    e.preventDefault();
    if (!goalFormData.name || !goalFormData.target_date) return;
    
    if (goalFormData.id) {
      // Update
      const { data, error } = await supabase
        .from('goals')
        .update({ name: goalFormData.name, target_date: goalFormData.target_date })
        .eq('id', goalFormData.id)
        .select();
      if (!error && data) {
        setGoals(goals.map(g => g.id === goalFormData.id ? data[0] : g));
        setIsGoalModalOpen(false);
        showToast('Goal updated successfully!');
      } else {
        showToast('Failed to update goal.');
      }
    } else {
      // Insert
      const { data, error } = await supabase
        .from('goals')
        .insert([{ name: goalFormData.name, target_date: goalFormData.target_date }])
        .select();

      if (!error && data) {
        setGoals([data[0], ...goals]);
        setIsGoalModalOpen(false);
        showToast('Goal activated successfully!');
      } else {
        showToast('Failed to save goal.');
      }
    }
  };

  const handleGoalDelete = async (id: any) => {
    if (!confirm('Are you sure you want to abandon this directive?')) return;
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (!error) {
      setGoals(goals.filter(g => g.id !== id));
      showToast('Directive removed.');
    } else {
      showToast('Failed to remove directive.');
    }
  };

  const showToast = (message: any) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const startRest = (seconds: any) => {
    setRestTime(seconds);
    setIsResting(true);
    setRestFinished(false);
  };

  const formatRestTime = (secs: any) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const openLogModal = (presetName: any = '') => {
    setEditingExercise(null);
    setFormData({ name: presetName, sets: '', reps: '', weight: '', duration: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (ex: any) => {
    setEditingExercise(ex);
    setFormData({
      name: ex.name,
      sets: ex.sets || '',
      reps: ex.reps || '',
      weight: ex.weight || '',
      duration: ex.duration || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!formData.name) return;

    const exerciseData = {
      name: formData.name,
      sets: parseInt(formData.sets) || 0,
      reps: parseInt(formData.reps) || 0,
      weight: parseFloat(formData.weight) || 0,
      duration: parseInt(formData.duration) || 0
    };

    if (editingExercise) {
      // Update existing
      const { data, error } = await supabase
        .from('exercises')
        .update(exerciseData)
        .eq('id', editingExercise.id)
        .select();

      if (!error && data) {
        setExercises(exercises.map(ex => ex.id === editingExercise.id ? data[0] : ex));
        setIsModalOpen(false);
        showToast('Exercise updated!');
        startRest(90); // Auto-start a 90s rest after logging a set
      }
    } else {
      // Insert new
      const { data, error } = await supabase
        .from('exercises')
        .insert([exerciseData])
        .select();

      if (!error && data) {
        setExercises([data[0], ...exercises]);
        setIsModalOpen(false);
        const earnedSp = 10 * (exerciseData.sets || 1);
        awardSkillPoints(earnedSp, `Logged ${exerciseData.name}`);
        startRest(90); // Auto-start rest timer
      }
    }
  };

  const handleDelete = async (id: any) => {
    const { error } = await supabase
      .from('exercises')
      .delete()
      .eq('id', id);

    if (!error) {
      setExercises(exercises.filter(ex => ex.id !== id));
      showToast('Exercise removed.');
    }
  };
  
  const startRoutine = async (routine: any) => {
    const newExercises = routine.exercises.map((exName: any) => ({
       name: exName,
       sets: 0,
       reps: 0,
       weight: 0,
       duration: 0
    }));
    
    const { data, error } = await supabase.from('exercises').insert(newExercises).select();
    if (!error && data) {
       // Insert prepends to top, but order by created_at. Data comes back in insert order.
       // We'll reverse it so the first exercise is at the bottom of the feed (oldest created).
       setExercises([...data.reverse(), ...exercises]);
       setActiveGamifiedRoutine(routine);
       setIsGamifiedOverlayOpen(true);
       setGamifiedActiveTimer(0);
       setGamifiedPhase('active');
       awardSkillPoints(50, `Routine Started: ${routine.name}`);
    }
  };

  const toggleLibraryExpand = (id: any) => {
    setExpandedExerciseId(expandedExerciseId === id ? null : id);
  };

  // --- Derived Data ---
  
  const todayStr = new Date().toDateString();
  const todaysExercises = exercises.filter(ex => new Date(ex.created_at).toDateString() === todayStr);
  const totalVolume = todaysExercises.reduce((acc, curr) => acc + (curr.sets * curr.reps * curr.weight), 0);
  const totalDuration = todaysExercises.reduce((acc, curr) => acc + curr.duration, 0);

  // 1. Weekly Volume Chart Data
  const chartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toDateString();
      
      const dayExercises = exercises.filter(ex => new Date(ex.created_at).toDateString() === dateString);
      const volume = dayExercises.reduce((acc, curr) => acc + (curr.sets * curr.reps * curr.weight), 0);
      
      data.push({
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        Volume: volume
      });
    }
    return data;
  }, [exercises]);

  // 2. Personal Records with 1RM Estimator (Brzycki Formula)
  const personalRecords = useMemo(() => {
    const prs: any = {};
    exercises.forEach(ex => {
      if (ex.weight > 0 && ex.reps > 0) {
        // Brzycki 1RM formula
        const oneRm = ex.reps === 1 ? ex.weight : ex.weight * (36 / (37 - ex.reps));
        if (!prs[ex.name] || oneRm > prs[ex.name].oneRm) {
          prs[ex.name] = { weight: ex.weight, reps: ex.reps, oneRm: oneRm, date: ex.created_at };
        }
      }
    });
    return Object.entries(prs)
      .map(([name, data]) => ({ name, ...(data as any) }))
      .sort((a, b) => b.oneRm - a.oneRm)
      .slice(0, 4);
  }, [exercises]);

  // 3. Workout Streaks
  const currentStreak = useMemo(() => {
    if (!exercises.length) return 0;
    
    const uniqueDates = [...new Set(exercises.map(ex => new Date(ex.created_at).toDateString()))];
    let streak = 0;
    let d = new Date();
    
    if (uniqueDates.includes(d.toDateString())) {
        streak++;
    } else if (uniqueDates.includes(new Date(d.valueOf() - 86400000).toDateString())) {
        d = new Date(d.valueOf() - 86400000);
        streak++;
    } else {
        return 0; 
    }
    
    while(true) {
        d = new Date(d.valueOf() - 86400000);
        if (uniqueDates.includes(d.toDateString())) {
            streak++;
        } else {
            break;
        }
    }
    return streak;
  }, [exercises]);

  // 4. Muscle Recovery Heatmap & Today's Focus
  const { recoveryStatus, todaysFocus } = useMemo(() => {
    const validCategories = ['CRANIAL CERVICAL', 'UPPER PUSH', 'UPPER PULL', 'LOWER BODY', 'DAILY ARMS_ABS'];
    const status: Record<string, number> = { 'CRANIAL CERVICAL': 100, 'UPPER PUSH': 100, 'UPPER PULL': 100, 'LOWER BODY': 100, 'DAILY ARMS_ABS': 100 };
    const exMap: Record<string, string> = {};
    library.forEach(lib => exMap[lib.name] = lib.category);
    
    // Recovery calculation
    exercises.forEach(ex => {
       const cat = exMap[ex.name];
       if (cat && status[cat] !== undefined) {
          const daysAgo = Math.floor((new Date().getTime() - new Date(ex.created_at).getTime()) / (1000 * 60 * 60 * 24));
          if (daysAgo === 0) status[cat] = Math.min(status[cat], 10);
          else if (daysAgo === 1) status[cat] = Math.min(status[cat], 40);
          else if (daysAgo === 2) status[cat] = Math.min(status[cat], 75);
       }
    });

    // Today's Focus calculation
    const todayStr = new Date().toDateString();
    const todayExercises = exercises.filter(ex => new Date(ex.created_at).toDateString() === todayStr);
    
    let focus = "READY TO TRAIN";
    if (todayExercises.length > 0) {
      const counts: Record<string, number> = {};
      todayExercises.forEach(ex => {
        let cat = exMap[ex.name];
        
        if (!cat && ex.name) {
          const found = Object.keys(exMap).find(k => k.toLowerCase() === ex.name.toLowerCase());
          if (found) cat = exMap[found];
        }
        
        if (!cat && ex.name) {
          const n = ex.name.toLowerCase();
          if (n.includes('squat') || n.includes('leg') || n.includes('calf')) cat = 'LOWER BODY';
          else if (n.includes('press') || n.includes('push') || n.includes('chest') || n.includes('ext')) cat = 'UPPER PUSH';
          else if (n.includes('row') || n.includes('pull') || n.includes('back') || n.includes('curl')) cat = 'UPPER PULL';
          else if (n.includes('neck') || n.includes('shrug')) cat = 'CRANIAL CERVICAL';
          else cat = 'DAILY ARMS_ABS';
        }

        if (cat) counts[cat] = (counts[cat] || 0) + 1;
      });
      let maxCat = null;
      let maxCount = 0;
      for (const [cat, count] of Object.entries(counts)) {
        if (count > maxCount) {
          maxCount = count;
          maxCat = cat;
        }
      }
      if (maxCat) focus = maxCat;
    } else {
      // Find most recovered
      let maxRec = -1;
      let maxCat = null;
      for (const [cat, rec] of Object.entries(status)) {
        if (rec > maxRec) {
          maxRec = rec;
          maxCat = cat;
        }
      }
      if (maxCat) focus = `SUGGESTED: ${maxCat}`;
    }

    return {
      recoveryStatus: Object.entries(status).map(([name, percent]) => ({ name, percent })),
      todaysFocus: focus
    };
  }, [exercises, library]);
  // Goal & Consistency Logic
  const goalStats = useMemo(() => {
    const activeGoal = goals.length > 0 ? goals[0] : null;
    let daysRemaining = null;
    if (activeGoal) {
      const target = new Date(activeGoal.target_date).getTime();
      const now = new Date().getTime();
      daysRemaining = Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
    }

    // Consistency Array (Last 14 Days)
    const consistency = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dStr = d.toDateString();
      const hit = exercises.some(ex => new Date(ex.created_at).toDateString() === dStr);
      consistency.push({ date: d, hit, isToday: i === 0 });
    }

    // Monthly Aggregation
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentMonthEx = exercises.filter(ex => new Date(ex.created_at) >= startOfMonth);
    const monthlyVolume = currentMonthEx.reduce((acc, ex) => acc + (ex.weight * ex.sets * ex.reps), 0);

    return { activeGoal, daysRemaining, consistency, monthlyVolume, monthlyWorkouts: new Set(currentMonthEx.map(ex => new Date(ex.created_at).toDateString())).size };
  }, [exercises, goals]);

  // 5. Gamification Achievements
  const achievements = useMemo(() => {
    return [
      { id: 1, title: 'First Workout', desc: 'Log your very first exercise', icon: <Star size={24} color="#fbbf24" />, unlocked: exercises.length > 0 },
      { id: 2, title: '3-Day Streak', desc: 'Workout 3 days in a row', icon: <Flame size={24} color="#f97316" />, unlocked: currentStreak >= 3 },
      { id: 3, title: 'Heavy Lifter', desc: 'Lift over 100kg on any exercise', icon: <Dumbbell size={24} color="#3b82f6" />, unlocked: exercises.some(ex => ex.weight >= 100) },
      { id: 4, title: 'Volume Master', desc: 'Achieve 5,000kg daily volume', icon: <Zap size={24} color="#8b5cf6" />, unlocked: totalVolume >= 5000 }
    ];
  }, [exercises, currentStreak, totalVolume]);

  // Dynamic Greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const categories = ['All', ...new Set(library.map(lib => lib.category))];
  const filteredLibrary = activeFilter === 'All' ? library : library.filter(lib => lib.category === activeFilter);

  const categoryImages: Record<string, string> = {
    'CRANIAL CERVICAL': '/images/gym_neck.png',
    'UPPER PUSH': '/images/gym_chest.png',
    'UPPER PULL': '/images/gym_back.png',
    'LOWER BODY': '/images/gym_legs.png',
    'DAILY ARMS_ABS': '/images/gym_arms_abs.png',
    'All': '/images/gym_all.png'
  };

  return (
    <div className="app-container" style={{ backgroundColor: '#09090b', position: 'relative', '--primary': themeAccentColor, '--primary-gradient': `linear-gradient(135deg, ${themeAccentColor} 0%, ${themeAccentColor}aa 100%)` } as any}>
      
      {/* Dynamic Background Layer */}
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundImage: themeBgUrl ? `url('${themeBgUrl}')` : 'radial-gradient(circle at 50% 0%, #3f0f0f 0%, #09090b 70%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        zIndex: -2
      }}></div>
      
      {/* Tint & Blur Overlay */}
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: themeTintColor,
        opacity: themeTintOpacity,
        backdropFilter: `blur(${themeBlur}px)`,
        WebkitBackdropFilter: `blur(${themeBlur}px)`,
        zIndex: -1
      }}></div>

      {/* Floating Acknowledge Me Quote */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        fontSize: '8vw', fontWeight: 900, color: 'rgba(255,255,255,0.03)',
        whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: -1,
        fontFamily: 'monospace', letterSpacing: '-0.05em'
      }}>
        ACKNOWLEDGE ME
      </div>
      
      <aside className="sidebar" style={{ background: 'rgba(9, 9, 11, 0.4)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
        <div>
          <div className="logo">
            <Activity className="logo-icon" size={32} strokeWidth={2.5} />
            <span className="text-gradient">OTC</span>
          </div>
          
          <nav className="nav-links">
            <div 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <Home size={22} />
              <span>Dashboard</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'routines' ? 'active' : ''}`}
              onClick={() => setActiveTab('routines')}
            >
              <LayoutList size={22} />
              <span>Routines</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'library' ? 'active' : ''}`}
              onClick={() => setActiveTab('library')}
            >
              <BookOpen size={22} />
              <span>Exercise Library</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={22} />
              <span>History</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'fuel' ? 'active' : ''}`}
              onClick={() => setActiveTab('fuel')}
            >
              <Utensils size={22} />
              <span>Fuel</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'volume' ? 'active' : ''}`}
              onClick={() => setActiveTab('volume')}
            >
              <Sheet size={22} />
              <span>Volume</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'biology' ? 'active' : ''}`}
              onClick={() => setActiveTab('biology')}
            >
              <Zap size={22} />
              <span>Biology</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'rivals' ? 'active' : ''}`}
              onClick={() => setActiveTab('rivals')}
            >
              <Swords size={22} />
              <span>Rivals Arena</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'skills' ? 'active' : ''}`}
              onClick={() => setActiveTab('skills')}
            >
              <Award size={22} />
              <span>Skill Path</span>
            </div>
            <div 
              className={`nav-item ${activeTab === 'form' ? 'active' : ''}`}
              onClick={() => setActiveTab('form')}
            >
              <Camera size={22} />
              <span>Form Scan</span>
            </div>
          </nav>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">
          <div className="header-user">
            <div className="header-title" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <p style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.85rem', letterSpacing: '1.5px', textTransform: 'uppercase' }}>ACKNOWLEDGE ME</p>
                <div style={{ background: 'rgba(220, 38, 38, 0.1)', border: '1px solid rgba(220, 38, 38, 0.3)', padding: '4px 12px', borderRadius: '12px', color: '#dc2626', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Target size={14} /> {todaysFocus}
                </div>
              </div>
              <h1 style={{ fontSize: '2.5rem', lineHeight: 1.1 }}>{getGreeting()}, {getTribalTitle()}!</h1>
              <p style={{ color: 'var(--text-muted)' }}>Defend your yard today.</p>
            </div>
          </div>
          <div className="header-actions">
            
            {/* Live Rest Timer Widget */}
            {(isResting || restFinished) && (
              <div 
                className={`rest-timer-widget ${restFinished && !isResting ? 'finished' : ''}`} 
                onClick={() => { if (restFinished && !isResting) setRestFinished(false); }}
                title="Rest Timer"
              >
                <BellRing size={20} />
                <span>{isResting ? formatRestTime(restTime) : 'Rest Over!'}</span>
                {isResting && (
                  <button style={{ background:'transparent', border:'none', color:'inherit', cursor:'pointer' }} onClick={(e) => { e.stopPropagation(); setIsResting(false); setRestTime(0); setRestFinished(false); }}>
                    <X size={16} />
                  </button>
                )}
                {restFinished && !isResting && (
                  <button style={{ background:'transparent', border:'none', color:'inherit', cursor:'pointer' }} onClick={(e) => { e.stopPropagation(); setRestFinished(false); }}>
                    <X size={16} />
                  </button>
                )}
              </div>
            )}

            <div className="streak-badge" title="Skill Points" style={{ background: 'rgba(251, 191, 36, 0.08)', border: '1px solid rgba(251, 191, 36, 0.3)', color: '#fbbf24', display: 'flex', gap: '6px' }}>
              <Award size={20} />
              <span>{skillPoints} SP</span>
            </div>

            {currentStreak > 0 && (
              <div className="streak-badge" title="Workout Streak">
                <Flame size={20} fill="currentColor" />
                <span>{currentStreak} Day{currentStreak > 1 ? 's' : ''}</span>
              </div>
            )}
            <button 
              onClick={startListening}
              className={`streak-badge ${isListening ? 'listening-pulse' : ''}`}
              title="Voice Log Command Console"
              style={{ 
                background: isListening ? 'rgba(220, 38, 38, 0.2)' : 'rgba(255,255,255,0.05)', 
                border: isListening ? '1px solid #dc2626' : '1px solid rgba(255,255,255,0.1)', 
                color: isListening ? '#dc2626' : '#fff',
                display: 'flex', 
                gap: '6px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                animation: isListening ? 'pulse 1.5s infinite' : 'none'
              }}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              <span>{isListening ? 'Listening...' : 'Voice Log'}</span>
            </button>
            <button className="btn-primary" onClick={() => openLogModal()}>
              <Plus size={22} strokeWidth={2.5} />
              <span>Log Exercise</span>
            </button>
            <div className="avatar">
              <Dumbbell size={24} color="var(--primary)" />
            </div>
          </div>
        </header>

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '6rem' }}>
            <Activity className="logo-icon" size={56} style={{ animation: 'spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite' }} />
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <>
                {goalStats.activeGoal ? (
                  <div className="glass-panel" style={{ marginBottom: '2.5rem', padding: '2.5rem', border: '1px solid rgba(220, 38, 38, 0.3)', background: 'linear-gradient(145deg, rgba(20, 0, 0, 0.9) 0%, rgba(10, 0, 0, 0.95) 100%)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--primary)', boxShadow: '0 0 20px var(--primary)' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem' }}>
                      
                      <div style={{ flex: '1 1 300px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.9rem', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Target size={16} /> PRIME DIRECTIVE
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                              onClick={() => {
                                setGoalFormData({ id: goalStats.activeGoal.id, name: goalStats.activeGoal.name, target_date: goalStats.activeGoal.target_date });
                                setIsGoalModalOpen(true);
                              }}
                              style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer' }}
                              title="Edit Directive"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleGoalDelete(goalStats.activeGoal.id)}
                              style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer' }}
                              title="Abandon Directive"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        </div>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem' }}>{goalStats.activeGoal.name}</h2>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '1.5rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1, color: 'var(--primary)', textShadow: '0 0 20px rgba(220,38,38,0.5)' }}>{goalStats.daysRemaining}</span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '1px', marginTop: '0.25rem' }}>DAYS REMAINING</span>
                          </div>
                          <div style={{ height: '40px', width: '1px', background: 'var(--border-color)' }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1 }}>{goalStats.monthlyVolume.toLocaleString()} kg</span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '1px', marginTop: '0.25rem' }}>MONTHLY VOLUME</span>
                          </div>
                          <div style={{ height: '40px', width: '1px', background: 'var(--border-color)' }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1 }}>{goalStats.monthlyWorkouts}</span>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '1px', marginTop: '0.25rem' }}>MONTHLY WORKOUTS</span>
                          </div>
                        </div>
                      </div>

                      <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, letterSpacing: '1px' }}>AUTOMATED CONSISTENCY TRACKER</span>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {goalStats.consistency.map((day, i) => (
                            <div 
                              key={i}
                              title={day.date.toDateString()}
                              style={{
                                width: '28px', height: '28px', borderRadius: '4px',
                                background: day.hit ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                border: day.isToday ? '2px solid white' : '1px solid rgba(255,255,255,0.1)',
                                boxShadow: day.hit ? '0 0 10px rgba(220,38,38,0.5)' : 'none',
                                transition: 'all 0.3s ease'
                              }}
                            />
                          ))}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#888' }}>Last 14 Days. Ticks automatically when you log a workout.</span>
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="glass-panel" style={{ marginBottom: '2.5rem', padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(220, 38, 38, 0.05)', border: '1px dashed rgba(220, 38, 38, 0.3)' }}>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.25rem' }}>No Active Goal Set</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Set a target date to enable the automated consistency tracker and countdown widget.</p>
                    </div>
                    <button className="btn-primary" onClick={() => {
                      setGoalFormData({ name: '', target_date: '' });
                      setIsGoalModalOpen(true);
                    }}>
                      <Target size={18} /> Set Goal
                    </button>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', border: '1px solid rgba(220, 38, 38, 0.2)', boxShadow: '0 8px 32px rgba(220, 38, 38, 0.05)', background: 'linear-gradient(145deg, rgba(24, 24, 27, 0.9) 0%, rgba(9, 9, 11, 0.95) 100%)', animationDelay: '0.1s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, letterSpacing: '1px' }}>TODAY'S EXERCISES</span>
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(220, 38, 38, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Dumbbell size={20} color="#dc2626" />
                      </div>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                      {todaysExercises.length}
                    </div>
                  </div>

                  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', border: '1px solid rgba(220, 38, 38, 0.2)', boxShadow: '0 8px 32px rgba(220, 38, 38, 0.05)', background: 'linear-gradient(145deg, rgba(24, 24, 27, 0.9) 0%, rgba(9, 9, 11, 0.95) 100%)', animationDelay: '0.2s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, letterSpacing: '1px' }}>TOTAL VOLUME</span>
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(220, 38, 38, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Flame size={20} color="#dc2626" />
                      </div>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                      {totalVolume} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>kg</span>
                    </div>
                  </div>

                  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', border: '1px solid rgba(220, 38, 38, 0.2)', boxShadow: '0 8px 32px rgba(220, 38, 38, 0.05)', background: 'linear-gradient(145deg, rgba(24, 24, 27, 0.9) 0%, rgba(9, 9, 11, 0.95) 100%)', animationDelay: '0.3s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, letterSpacing: '1px' }}>ACTIVE TIME</span>
                      <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(220, 38, 38, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Timer size={20} color="#dc2626" />
                      </div>
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                      {totalDuration} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>min</span>
                    </div>
                  </div>
                </div>

                <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                  <div className="glass-panel" style={{ padding: '2rem', animation: 'slideUp 0.5s ease forwards' }}>
                    <div className="section-title" style={{ marginBottom: '1.5rem' }}>
                      <h2>Weekly Volume</h2>
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="var(--primary)" stopOpacity={1}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.6}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ background: 'rgba(10,10,10,0.9)', border: '1px solid var(--border-highlight)', borderRadius: '0.75rem', color: '#fff' }}
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                          />
                          <Bar dataKey="Volume" fill="url(#colorVolume)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* PR Section */}
                  <div className="glass-panel" style={{ padding: '2rem', animation: 'slideUp 0.6s ease forwards' }}>
                    <div className="section-title" style={{ marginBottom: '1.5rem' }}>
                      <h2>1RM Records</h2>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {personalRecords.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
                          <Medal size={40} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                          <p>Log reps & weight to see your 1RM!</p>
                        </div>
                      ) : (
                        personalRecords.map((pr, idx) => (
                          <div key={idx} className="pr-card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{ color: idx === 0 ? '#fbbf24' : 'var(--text-muted)' }}>
                                <Trophy size={20} />
                              </div>
                              <div>
                                <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>{pr.name}</h4>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  {pr.weight}kg x {pr.reps}
                                </span>
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                                {Math.round(pr.oneRm)} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>kg</span>
                              </div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>Est. 1RM</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
                  {/* Muscle Recovery Heatmap */}
                  <InteractiveMuscleHeatmap 
                    recoveryStatus={recoveryStatus} 
                    onSelectCategory={(cat) => { setActiveTab('library'); setActiveFilter(cat); }}
                    accentColor={themeAccentColor}
                  />

                  {/* Gamification Achievements */}
                  <div className="glass-panel" style={{ padding: '2rem', animation: 'slideUp 0.8s ease forwards' }}>
                    <div className="section-title" style={{ marginBottom: '1.5rem' }}>
                      <h2>Achievements</h2>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      {achievements.map((badge) => (
                        <div key={badge.id} className={`achievement-badge ${badge.unlocked ? '' : 'locked'}`}>
                          <div style={{ flexShrink: 0 }}>{badge.icon}</div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: badge.unlocked ? '#fff' : 'var(--text-muted)' }}>{badge.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{badge.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Daily Mindset Widget */}
                <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', gridColumn: '1 / -1', position: 'relative', height: '280px', animation: 'slideUp 0.9s ease forwards', marginTop: '2rem' }}>
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/images/osho_portrait.jpg)', backgroundSize: 'cover', backgroundPosition: 'center 20%', opacity: 0.5 }}></div>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(5,5,5,1) 0%, rgba(5,5,5,0.7) 60%, transparent 100%)' }}></div>
                  <div style={{ position: 'relative', zIndex: 10, padding: '3rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <p style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.85rem', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '1rem' }}>DAILY MINDSET</p>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 600, maxWidth: '50%', lineHeight: 1.4, color: '#fff' }}>"Intelligence is dangerous. Intelligence means you will start thinking on your own; you will start looking around on your own."</h2>
                    <p style={{ marginTop: '1rem', color: '#fbbf24', fontWeight: 600, letterSpacing: '1px' }}>— Osho</p>
                  </div>
                </div>

                <div className="section-title" style={{ marginTop: '3rem' }}>
                  <h2>Today's Routine</h2>
                  <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </span>
                </div>

                <div className="exercise-list">
                  {todaysExercises.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <Dumbbell size={56} style={{ opacity: 0.15, marginBottom: '1.5rem', marginInline: 'auto' }} />
                      <h3 style={{ color: 'var(--text-main)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>No exercises logged today</h3>
                      <p style={{ marginBottom: '1.5rem' }}>Start a routine or log an exercise to get moving!</p>
                      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button className="btn-secondary" onClick={() => setActiveTab('routines')}>
                          View Routines
                        </button>
                        <button className="btn-primary" onClick={() => openLogModal()}>
                          Log Exercise
                        </button>
                      </div>
                    </div>
                  ) : (
                    todaysExercises.map((ex, i) => (
                      <div key={ex.id} className="exercise-item glass-panel" style={{ animationDelay: `${0.4 + (i * 0.1)}s` }}>
                        <div className="exercise-details">
                          <div className="exercise-icon">
                            <Activity size={26} color={ex.sets > 0 ? "var(--primary)" : "var(--text-muted)"} />
                          </div>
                          <div>
                            <div className="exercise-name">{ex.name}</div>
                            <div className="exercise-meta">
                              {ex.sets > 0 ? <span className="meta-chip">{ex.sets} Sets</span> : <span style={{color: 'var(--danger)'}}>Pending</span>}
                              {ex.reps > 0 && <span className="meta-chip">{ex.reps} Reps</span>}
                              {ex.weight > 0 && <span className="meta-chip">{ex.weight} kg</span>}
                            </div>
                          </div>
                        </div>
                        <div className="exercise-actions">
                          <button className="icon-btn" onClick={() => openEditModal(ex)} title="Edit Exercise">
                            <Edit2 size={20} />
                          </button>
                          <button className="icon-btn danger" onClick={() => handleDelete(ex.id)} title="Remove Exercise">
                            <Trash2 size={22} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {activeTab === 'routines' && (
              <div className="glass-panel" style={{ padding: '2.5rem', animation: 'slideUp 0.5s ease forwards' }}>
                <h2 style={{ marginBottom: '0.5rem', fontSize: '1.75rem', fontWeight: 800 }}>Workout Routines</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Select a template to instantly queue up your workout.</p>
                
                <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                  {routines.map((routine: any) => (
                    <div key={routine.id} className="routine-card">
                      <div className="routine-title">{routine.name}</div>
                      <div className="routine-meta">{routine.exercises.length} Exercises</div>
                      
                      <div className="routine-exercises">
                        {routine.exercises.slice(0,3).map((ex: any, idx: number) => (
                          <div key={idx} className="routine-exercise-item">
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                            {ex}
                          </div>
                        ))}
                        {routine.exercises.length > 3 && (
                          <div className="routine-exercise-item" style={{ background: 'transparent', color: 'var(--text-muted)' }}>
                            + {routine.exercises.length - 3} more...
                          </div>
                        )}
                      </div>
                      
                      <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => startRoutine(routine)}>
                        <Play size={18} fill="currentColor" /> Start Routine
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'library' && (
              <div className="glass-panel" style={{ padding: '2.5rem', animation: 'slideUp 0.5s ease forwards' }}>
                <h2 style={{ marginBottom: '0.5rem', fontSize: '1.75rem', fontWeight: 800 }}>Exercise Library</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Learn how to perform common exercises with perfect form.</p>
                
                <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '2.5rem' }}>
                  {categories.map(cat => (
                    <div 
                      key={cat}
                      onClick={() => setActiveFilter(cat)}
                      style={{
                        position: 'relative',
                        height: '160px',
                        borderRadius: '1rem',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: activeFilter === cat ? '2px solid var(--primary)' : '2px solid transparent',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ position: 'absolute', inset: 0, backgroundImage: `url("${categoryImages[cat] || '/images/cbum_weight.jpg'}")`, backgroundSize: 'cover', backgroundPosition: 'center top', opacity: activeFilter === cat ? 0.9 : 0.4 }}></div>
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 100%)' }}></div>
                      <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', right: '1rem', fontWeight: 800, fontSize: '1.25rem', color: '#fff', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        {cat}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="exercise-list">
                  {filteredLibrary.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
                      <p>Loading library...</p>
                    </div>
                  ) : (
                    filteredLibrary.map(lib => (
                      <div 
                        key={lib.id} 
                        className="glass-panel" 
                        style={{ padding: '1.5rem', cursor: 'pointer', marginBottom: '1rem', transition: 'all 0.3s ease' }}
                        onClick={() => toggleLibraryExpand(lib.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{lib.name}</h3>
                            <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>{lib.category}</span>
                          </div>
                          <ChevronDown size={24} style={{ transform: expandedExerciseId === lib.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s ease', color: 'var(--text-muted)' }} />
                        </div>
                        
                        {expandedExerciseId === lib.id && (
                          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', animation: 'fadeIn 0.3s ease' }}>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>{lib.description}</p>
                            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>Steps to Perform:</h4>
                            <ol style={{ paddingLeft: '1.5rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              {lib.steps.map((step: any, index: number) => (
                                <li key={index} style={{ paddingLeft: '0.5rem' }}>{step}</li>
                              ))}
                            </ol>
                            <button 
                              className="btn-secondary" 
                              style={{ marginTop: '1.5rem' }}
                              onClick={(e: any) => {
                                e.stopPropagation();
                                openLogModal(lib.name);
                              }}
                            >
                              Log this exercise
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="glass-panel" style={{ padding: '2.5rem', animation: 'slideUp 0.5s ease forwards' }}>
                <h2 style={{ marginBottom: '2rem', fontSize: '1.75rem', fontWeight: 800 }}>Workout History</h2>
                <div className="exercise-list">
                  {exercises.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
                      <History size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                      <p>No history available yet.</p>
                    </div>
                  ) : (
                    exercises.map(ex => (
                      <div key={ex.id} className="exercise-item" style={{ borderBottom: '1px solid var(--border-color)', padding: '1.25rem 0', borderRadius: 0, background: 'transparent', boxShadow: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', width: '100%', justifyContent: 'space-between' }}>
                          <div style={{ flex: 1 }}>
                            <div className="exercise-name" style={{ fontSize: '1.15rem' }}>{ex.name}</div>
                            <div className="exercise-meta" style={{ marginTop: '0.5rem' }}>
                              <span style={{ color: 'var(--primary)' }}>{new Date(ex.created_at).toLocaleDateString()}</span>
                              <span>•</span>
                              {ex.sets > 0 && <span>{ex.sets}x{ex.reps}</span>}
                              {ex.weight > 0 && <span>{ex.weight}kg</span>}
                              {ex.duration > 0 && <span>{ex.duration}m</span>}
                            </div>
                          </div>
                          <button className="icon-btn danger" onClick={() => handleDelete(ex.id)}>
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'fuel' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'slideUp 0.5s ease forwards' }}>
                <HypertrophyFluidLab />
                <div className="glass-panel" style={{ padding: '2.5rem' }}>
                  <h2 style={{ marginBottom: '0.5rem', fontSize: '1.75rem', fontWeight: 800 }}>Fuel & Nutrition</h2>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Vegetarian Hypertrophy Bulking Protocol (2,800 - 3,200 kcal)</p>
                  
                  <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr', gap: '2rem' }}>
                    
                    {/* 6-Day Veg Diet */}
                    <div className="glass-panel" style={{ padding: '2rem', background: 'rgba(212, 175, 55, 0.05)', border: '1px solid var(--border-highlight)' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={20} /> Pure Vegetarian Bulking (Days 1-6)
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {dietData.filter(m => m.dayType === 'pure_veg').map((meal: any) => (
                          <div key={meal.id} style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                            <h4 style={{ fontWeight: 600 }}>Meal {meal.mealNumber}: {meal.mealName}</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{meal.ingredients.join(' + ')}</p>
                            <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{meal.purposeMacro}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                      {/* 1-Day Egg Refeed */}
                      <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Target size={20} color="var(--primary)" /> Egg Rotation (Day 7)
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {dietData.filter(m => m.dayType === 'egg_rotation').map((meal: any) => (
                            <div key={meal.id}>
                              <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Meal {meal.mealNumber}: {meal.mealName}</h4>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{meal.ingredients.join(', ')}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* DO NOT EAT */}
                      <div className="glass-panel" style={{ padding: '2rem', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.05)' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--danger)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <X size={20} /> {restrictionsData.title}
                        </h3>
                        <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {restrictionsData.items.map((item: any, idx: number) => (
                            <li key={idx}>
                              <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                                <span style={{ color: 'var(--danger)', marginTop: '2px' }}>✖</span> {item.name}
                              </div>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: '1.25rem', marginTop: '0.25rem' }}>{item.reason}</div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {activeTab === 'volume' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', animation: 'slideUp 0.5s ease forwards' }}>
                <VolumeEstimator />
                <AI1RMPredictor exercises={exercises} currentStreak={currentStreak} />
              </div>
            )}

            {activeTab === 'biology' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '64rem', margin: '0 auto', width: '100%', animation: 'slideUp 0.5s ease forwards' }}>
                
                {/* ── HERO: SCORE + RANK ── */}
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'stretch' }}>
                  
                  {/* LEFT: Giant Ring */}
                  <div style={{ background: 'rgba(24,24,27,0.5)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1.25rem', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: '220px', position: 'relative', overflow: 'hidden' }}>
                    {/* Ambient glow behind ring */}
                    <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: `radial-gradient(circle, ${data.score >= 90 ? 'rgba(244,63,94,0.15)' : data.score >= 75 ? 'rgba(251,191,36,0.12)' : 'rgba(113,113,122,0.08)'} 0%, transparent 70%)`, filter: 'blur(20px)' }}></div>
                    
                    <svg width="160" height="160" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)', position: 'relative', zIndex: 1 }}>
                      <circle cx="50" cy="50" r="42" stroke="#18181b" strokeWidth="6" fill="transparent" />
                      <circle cx="50" cy="50" r="42" stroke="#27272a" strokeWidth="6" fill="transparent" strokeDasharray="4 4" opacity="0.3" />
                      <circle 
                        cx="50" cy="50" r="42" 
                        stroke={data.score >= 90 ? '#f43f5e' : data.score >= 75 ? '#f59e0b' : data.score >= 50 ? '#3b82f6' : '#ef4444'} 
                        strokeWidth="6" fill="transparent" 
                        strokeDasharray="263.9"
                        strokeDashoffset={263.9 - (263.9 * data.score) / 100}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.5s ease', filter: `drop-shadow(0 0 8px ${data.score >= 90 ? 'rgba(244,63,94,0.5)' : data.score >= 75 ? 'rgba(251,191,36,0.4)' : 'rgba(113,113,122,0.2)'})` }}
                      />
                    </svg>
                    <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
                      <span style={{ fontSize: '2.75rem', fontWeight: 900, color: '#fafafa', fontFamily: 'monospace', lineHeight: 1 }}>{data.score}</span>
                      <span style={{ fontSize: '0.55rem', fontFamily: 'monospace', letterSpacing: '0.25em', color: '#52525b', marginTop: '2px' }}>ANABOLIC INDEX</span>
                    </div>
                  </div>

                  {/* RIGHT: Rank + Live Status */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {/* Rank Card */}
                    <div style={{ flex: 1, background: 'rgba(24,24,27,0.5)', border: `1px solid ${data.score >= 90 ? 'rgba(244,63,94,0.25)' : data.score >= 75 ? 'rgba(251,191,36,0.2)' : 'rgba(39,39,42,0.6)'}`, borderRadius: '1.25rem', padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', top: 0, right: 0, width: '200px', height: '100%', background: `linear-gradient(to left, ${data.score >= 90 ? 'rgba(244,63,94,0.05)' : data.score >= 75 ? 'rgba(251,191,36,0.04)' : 'rgba(39,39,42,0.05)'}, transparent)` }}></div>
                      <span style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.2em', display: 'block', marginBottom: '0.5rem' }}>BIOLOGICAL STATUS</span>
                      <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fafafa', letterSpacing: '-0.02em', lineHeight: 1.1 }}>{data.rank}</h2>
                      <p style={{ fontSize: '0.75rem', color: '#71717a', marginTop: '0.5rem', lineHeight: 1.5, maxWidth: '400px' }}>
                        {data.score >= 90 ? 'Peak anabolism. Testosterone and GH are at maximum. Your muscles are actively synthesizing density.' :
                         data.score >= 75 ? 'High growth secured. Solid density and clean fuel. Minor sleep adjustments for perfection.' :
                         data.score >= 50 ? 'Sub-optimal. Habits are standard, not breaking genetic boundaries. Intensify focus.' :
                         'Cortisol dominance. Body is scavenging muscle tissue. Correct immediately.'}
                      </p>
                    </div>
                    {/* Live Telemetry Strip */}
                    <div style={{ background: 'rgba(9,9,11,0.6)', border: '1px solid rgba(39,39,42,0.4)', borderRadius: '0.75rem', padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'monospace', fontSize: '0.65rem', color: '#52525b' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', boxShadow: '0 0 6px rgba(52,211,153,0.5)', animation: 'pulseStreak 2s infinite' }}></span>
                      <span>TELEMETRY LIVE</span>
                      <span style={{ color: '#3f3f46' }}>|</span>
                      <span style={{ color: '#71717a' }}>Amino acid saturation peak • Cortisol suppressed • mTOR pathway active</span>
                    </div>
                  </div>
                </div>

                <DailyReadinessIndex />

                <AnabolicSleepWave sleepHours={sleepHours} />

                {/* ── THE 4 PILLARS (Vertical bar chart style) ── */}
                <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1.25rem', padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '0.7rem', fontWeight: 700, color: '#71717a', fontFamily: 'monospace', letterSpacing: '0.15em', marginBottom: '1.25rem' }}>THE 4 PILLARS OF ANABOLISM</h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                    {/* Sleep */}
                    <div style={{ background: 'rgba(9,9,11,0.5)', border: '1px solid rgba(39,39,42,0.5)', borderRadius: '1rem', padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.75rem' }}>🌙</span>
                      <div style={{ width: '100%', height: '80px', background: 'rgba(39,39,42,0.3)', borderRadius: '0.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', position: 'relative' }}>
                        <div style={{ width: '100%', background: 'linear-gradient(180deg, #818cf8cc, #818cf866)', borderRadius: '0.375rem 0.375rem 0 0', transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)', height: `${Math.min((sleepHours / 10) * 100, 100)}%`, boxShadow: '0 0 10px rgba(129,140,248,0.2)' }}></div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#e4e4e7', fontFamily: 'monospace' }}>{sleepHours}</div>
                        <div style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.1em' }}>HRS SLEEP</div>
                      </div>
                    </div>

                    {/* Workout */}
                    <div style={{ background: 'rgba(9,9,11,0.5)', border: '1px solid rgba(39,39,42,0.5)', borderRadius: '1rem', padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.75rem' }}>⏱️</span>
                      <div style={{ width: '100%', height: '80px', background: 'rgba(39,39,42,0.3)', borderRadius: '0.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                        <div style={{ width: '100%', background: `linear-gradient(180deg, ${workoutDuration > 70 ? '#f59e0bcc' : '#34d399cc'}, ${workoutDuration > 70 ? '#f59e0b66' : '#34d39966'})`, borderRadius: '0.375rem 0.375rem 0 0', transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)', height: `${Math.min((workoutDuration / 90) * 100, 100)}%`, boxShadow: `0 0 10px ${workoutDuration > 70 ? 'rgba(245,158,11,0.2)' : 'rgba(52,211,153,0.2)'}` }}></div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#e4e4e7', fontFamily: 'monospace' }}>{workoutDuration}</div>
                        <div style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.1em' }}>MINS DENSITY</div>
                      </div>
                    </div>

                    {/* Nutrient */}
                    <div style={{ background: 'rgba(9,9,11,0.5)', border: `1px solid ${nutrientWindowMet ? 'rgba(52,211,153,0.2)' : 'rgba(39,39,42,0.5)'}`, borderRadius: '1rem', padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.75rem' }}>🍱</span>
                      <div style={{ width: '100%', height: '80px', background: 'rgba(39,39,42,0.3)', borderRadius: '0.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                        <div style={{ width: '100%', background: nutrientWindowMet ? 'linear-gradient(180deg, #34d399cc, #34d39966)' : 'linear-gradient(180deg, #3f3f46cc, #3f3f4666)', borderRadius: '0.375rem 0.375rem 0 0', transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)', height: nutrientWindowMet ? '85%' : '15%', boxShadow: nutrientWindowMet ? '0 0 10px rgba(52,211,153,0.2)' : 'none' }}></div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1rem', fontWeight: 900, color: nutrientWindowMet ? '#34d399' : '#52525b', fontFamily: 'monospace' }}>{nutrientWindowMet ? 'ACTIVE' : 'MISSED'}</div>
                        <div style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.1em' }}>FUEL GATE</div>
                      </div>
                    </div>

                    {/* Neuro */}
                    <div style={{ background: 'rgba(9,9,11,0.5)', border: '1px solid rgba(39,39,42,0.5)', borderRadius: '1rem', padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.75rem' }}>🧠</span>
                      <div style={{ width: '100%', height: '80px', background: 'rgba(39,39,42,0.3)', borderRadius: '0.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                        <div style={{ width: '100%', background: 'linear-gradient(180deg, #fbbf24cc, #fbbf2466)', borderRadius: '0.375rem 0.375rem 0 0', transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)', height: `${(dailySectorsCleared / 5) * 100}%`, boxShadow: '0 0 10px rgba(251,191,36,0.2)' }}></div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#e4e4e7', fontFamily: 'monospace' }}>{dailySectorsCleared}/5</div>
                        <div style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '0.1em' }}>NEURO DRIVE</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── HORMONAL SPECTRUM (Dual Gauge) ── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  {/* Testosterone */}
                  <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1.25rem', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '0.7rem', fontWeight: 700, color: '#34d399', fontFamily: 'monospace', letterSpacing: '0.15em' }}>🧬 ANABOLIC PIPELINE</h3>
                      <span style={{ fontSize: '1.25rem', fontWeight: 900, fontFamily: 'monospace', color: '#34d399' }}>{data.testosteroneLevel}%</span>
                    </div>
                    <div style={{ width: '100%', height: '10px', background: '#18181b', borderRadius: '999px', overflow: 'hidden', position: 'relative' }}>
                      <div style={{ height: '100%', background: 'linear-gradient(90deg, #065f46, #34d399, #6ee7b7)', borderRadius: '999px', transition: 'width 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)', width: `${data.testosteroneLevel}%`, boxShadow: '0 0 12px rgba(52,211,153,0.4)' }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.6rem', fontFamily: 'monospace', color: '#3f3f46' }}>
                      <span>Depleted</span>
                      <span>Baseline</span>
                      <span>Peak Surge</span>
                    </div>
                  </div>

                  {/* Cortisol */}
                  <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1.25rem', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '0.7rem', fontWeight: 700, color: '#f43f5e', fontFamily: 'monospace', letterSpacing: '0.15em' }}>⚠️ CATABOLIC THRESHOLD</h3>
                      <span style={{ fontSize: '1.25rem', fontWeight: 900, fontFamily: 'monospace', color: '#f43f5e' }}>{data.cortisolLevel}%</span>
                    </div>
                    <div style={{ width: '100%', height: '10px', background: '#18181b', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: 'linear-gradient(90deg, #4c1d25, #f43f5e, #fda4af)', borderRadius: '999px', transition: 'width 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)', width: `${data.cortisolLevel}%`, boxShadow: `0 0 12px rgba(244,63,94,${data.cortisolLevel > 50 ? 0.5 : 0.2})` }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.6rem', fontFamily: 'monospace', color: '#3f3f46' }}>
                      <span>Suppressed</span>
                      <span>Elevated</span>
                      <span>CRITICAL</span>
                    </div>
                  </div>
                </div>

                {/* ── DAILY COMPLIANCE INPUT ── */}
                <div style={{ background: 'rgba(24,24,27,0.4)', border: '1px solid rgba(39,39,42,0.6)', borderRadius: '1.25rem', padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '0.7rem', fontWeight: 700, color: '#71717a', fontFamily: 'monospace', letterSpacing: '0.15em', marginBottom: '1.25rem' }}>DAILY COMPLIANCE INPUT</h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Sleep Slider */}
                    <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(39,39,42,0.4)', borderRadius: '0.75rem', padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#71717a' }}>🌙 Sleep Hours</span>
                        <span style={{ fontSize: '0.8rem', fontFamily: 'monospace', fontWeight: 700, color: '#818cf8' }}>{sleepHours} hrs</span>
                      </div>
                      <input type="range" min="0" max="12" step="0.5" value={sleepHours} onChange={(e) => setSleepHours(Number(e.target.value))} style={{ width: '100%', height: '6px', accentColor: '#818cf8', cursor: 'pointer' }} />
                    </div>

                    {/* Workout Slider */}
                    <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(39,39,42,0.4)', borderRadius: '0.75rem', padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#71717a' }}>⏱️ Workout Duration</span>
                        <span style={{ fontSize: '0.8rem', fontFamily: 'monospace', fontWeight: 700, color: workoutDuration > 70 ? '#f59e0b' : '#34d399' }}>{workoutDuration} mins</span>
                      </div>
                      <input type="range" min="0" max="150" step="5" value={workoutDuration} onChange={(e) => setWorkoutDuration(Number(e.target.value))} style={{ width: '100%', height: '6px', accentColor: '#34d399', cursor: 'pointer' }} />
                    </div>

                    {/* Toggles Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      {/* Nutrient Window */}
                      <button onClick={() => setNutrientWindowMet(!nutrientWindowMet)} style={{ background: nutrientWindowMet ? 'rgba(52,211,153,0.08)' : 'rgba(9,9,11,0.4)', border: `1px solid ${nutrientWindowMet ? 'rgba(52,211,153,0.3)' : 'rgba(39,39,42,0.4)'}`, borderRadius: '0.75rem', padding: '1rem', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#71717a' }}>🍱 Nutrient Window</span>
                          <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', fontWeight: 700, color: nutrientWindowMet ? '#34d399' : '#52525b', background: nutrientWindowMet ? 'rgba(52,211,153,0.15)' : 'rgba(39,39,42,0.5)', padding: '0.25rem 0.625rem', borderRadius: '0.375rem', border: `1px solid ${nutrientWindowMet ? 'rgba(52,211,153,0.3)' : 'rgba(63,63,70,0.5)'}` }}>
                            {nutrientWindowMet ? 'YES' : 'NO'}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.6rem', color: '#3f3f46', fontFamily: 'monospace', marginTop: '0.375rem' }}>Protein & carbs within 45 mins post-workout</p>
                      </button>

                      {/* Neuro Sectors */}
                      <div style={{ background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(39,39,42,0.4)', borderRadius: '0.75rem', padding: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#71717a' }}>🧠 Sectors Cleared</span>
                          <input type="number" min="0" max="5" value={dailySectorsCleared} onChange={(e) => setDailySectorsCleared(Number(e.target.value))} style={{ width: '3.5rem', background: 'rgba(39,39,42,0.5)', border: '1px solid rgba(63,63,70,0.5)', borderRadius: '0.375rem', padding: '0.25rem', textAlign: 'center', fontSize: '0.8rem', fontFamily: 'monospace', fontWeight: 700, color: '#fbbf24', outline: 'none' }} />
                        </div>
                        <p style={{ fontSize: '0.6rem', color: '#3f3f46', fontFamily: 'monospace', marginTop: '0.375rem' }}>Arms, Abs, Forearms, Neck, Jaw (max 5)</p>
                      </div>
                    </div>

                    {/* Contamination Risk */}
                    <button onClick={() => setDietViolated(!dietViolated)} style={{ width: '100%', background: dietViolated ? 'rgba(244,63,94,0.08)' : 'rgba(9,9,11,0.4)', border: `1px solid ${dietViolated ? 'rgba(244,63,94,0.35)' : 'rgba(39,39,42,0.4)'}`, borderRadius: '0.75rem', padding: '1rem 1.25rem', cursor: 'pointer', textAlign: 'left', transition: 'all 0.3s', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: dietViolated ? '#f43f5e' : '#71717a' }}>🚫 Contamination Risk — Maida, Sugar, or Fried Oils</span>
                        <p style={{ fontSize: '0.6rem', color: '#3f3f46', fontFamily: 'monospace', marginTop: '0.25rem' }}>Triggers instant catabolic override</p>
                      </div>
                      <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', fontWeight: 700, color: dietViolated ? '#f43f5e' : '#52525b', background: dietViolated ? 'rgba(244,63,94,0.15)' : 'rgba(39,39,42,0.5)', padding: '0.375rem 0.75rem', borderRadius: '0.375rem', border: `1px solid ${dietViolated ? 'rgba(244,63,94,0.4)' : 'rgba(63,63,70,0.5)'}`, whiteSpace: 'nowrap' as any }}>
                        {dietViolated ? 'VIOLATION' : 'CLEAN'}
                      </span>
                    </button>
                  </div>
                </div>

              </div>
            )}

            {activeTab === 'rivals' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'slideUp 0.5s ease forwards' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fafafa', letterSpacing: '-0.02em' }}>
                      {rivalsSubTab === 'duels' ? '1v1 Challenge Arena' : 'Global Yard Leaderboard'}
                    </h2>
                    <p style={{ fontSize: '0.65rem', color: '#52525b', fontFamily: 'monospace', marginTop: '2px', letterSpacing: '0.15em' }}>
                      {rivalsSubTab === 'duels' ? 'HYPERTROPHY VOLUME WAR × CONSISTENCY BATTLE' : 'DUEL WITH AI LEGENDS AND CLAIM GOLD'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => setRivalsSubTab('duels')}
                      style={{ padding: '6px 12px', fontSize: '0.8rem', background: rivalsSubTab === 'duels' ? 'var(--primary)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 800 }}
                    >
                      1v1 Duels
                    </button>
                    <button 
                      onClick={() => setRivalsSubTab('leaderboard')}
                      style={{ padding: '6px 12px', fontSize: '0.8rem', background: rivalsSubTab === 'leaderboard' ? 'var(--primary)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 800 }}
                    >
                      Global Leaderboard
                    </button>
                  </div>
                </div>

                {rivalsSubTab === 'leaderboard' ? (
                  <GlobalYardLeaderboard userVolume={totalVolume} />
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '-1rem' }}>
                      <button 
                        onClick={() => setChallengeType('volume')}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', background: challengeType === 'volume' ? 'var(--primary)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 800 }}
                      >
                        Volume War
                      </button>
                      <button 
                        onClick={() => setChallengeType('consistency')}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', background: challengeType === 'consistency' ? 'var(--primary)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 800 }}
                      >
                        Consistency Battle
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
                  
                  {/* Duel Arena Card */}
                  <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', flex: '2 1 400px' }}>
                    
                    {/* Selected Rival Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.25rem', color: '#fff' }}>
                          {selectedRival.charAt(0)}
                        </div>
                        <div>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Duel with {selectedRival}</h3>
                          <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Active 7-Day Match</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#52525b', display: 'block' }}>CHALLENGE MODE</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase' }}>
                          {challengeType === 'volume' ? 'Volume War' : 'Consistency'}
                        </span>
                      </div>
                    </div>

                    {/* Tug of War Glowing Bar */}
                    <div style={{ background: 'rgba(9,9,11,0.6)', border: '1px solid rgba(255,255,255,0.03)', padding: '2rem 1.5rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 800, fontFamily: 'monospace' }}>
                        <span style={{ color: 'var(--primary)' }}>YOU (TRIBAL CHIEF)</span>
                        <span style={{ color: '#3b82f6' }}>{selectedRival.toUpperCase()}</span>
                      </div>

                      {/* Bar and rope marker */}
                      {(() => {
                        const userVal = challengeType === 'volume' ? totalVolume : currentStreak;
                        const rivalObj = rivals.find(r => r.name.toLowerCase() === selectedRival.toLowerCase()) || { volumeToday: 3000, consistency: 70 };
                        const rivalVal = challengeType === 'volume' ? rivalObj.volumeToday : rivalObj.consistency;
                        
                        const total = (userVal + rivalVal) || 1;
                        const ratio = Math.max(10, Math.min(90, (userVal / total) * 100));

                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ position: 'relative', height: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'visible' }}>
                              
                              {/* Left fill (User red) */}
                              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${ratio}%`, background: 'linear-gradient(90deg, rgba(220,38,38,0.2) 0%, var(--primary) 100%)', borderRadius: '10px 0 0 10px', transition: 'all 0.5s ease', boxShadow: '0 0 15px var(--primary)' }} />
                              
                              {/* Right fill (Rival blue) */}
                              <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${100 - ratio}%`, background: 'linear-gradient(270deg, rgba(59,130,246,0.2) 0%, #3b82f6 100%)', borderRadius: '0 10px 10px 0', transition: 'all 0.5s ease', boxShadow: '0 0 15px #3b82f6' }} />

                              {/* Tug-of-war flag/rope knot marker */}
                              <div 
                                style={{
                                  position: 'absolute',
                                  left: `calc(${ratio}% - 12px)`,
                                  top: '-4px',
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  background: '#fff',
                                  border: '3px solid #000',
                                  boxShadow: '0 0 10px rgba(255,255,255,0.8)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 900,
                                  fontSize: '10px',
                                  color: '#000',
                                  transition: 'left 0.5s ease',
                                  zIndex: 5
                                }}
                              >
                                ⚔️
                              </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                              <span>{userVal.toLocaleString()} {challengeType === 'volume' ? 'kg' : 'days'}</span>
                              <span>{rivalVal.toLocaleString()} {challengeType === 'volume' ? 'kg' : 'days'}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Rival Chatter Box */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: '#52525b', letterSpacing: '1px' }}>RIVAL CHATTER TELEMETRY:</span>
                      <div style={{ background: 'rgba(9, 9, 11, 0.4)', border: '1px solid rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
                        {(() => {
                          const userVal = challengeType === 'volume' ? totalVolume : currentStreak;
                          const rivalObj = rivals.find(r => r.name.toLowerCase() === selectedRival.toLowerCase()) || { volumeToday: 3000, consistency: 70, bio: 'Bring it!' };
                          const rivalVal = challengeType === 'volume' ? rivalObj.volumeToday : rivalObj.consistency;

                          let quote = `"${rivalObj.bio}"`;
                          if (userVal > rivalVal) {
                            quote = `"${selectedRival}: 'Lucky sets today. Tomorrow I lock in God Mode. Watch your back.'"`;
                          } else if (userVal < rivalVal) {
                            quote = `"${selectedRival}: 'Is that the best the Tribal Chief can do? I own this yard!'"`;
                          } else {
                            quote = `"${selectedRival}: 'Gridlocked. Show me what mechanical tension really looks like.'"`;
                          }

                          return (
                            <p style={{ fontStyle: 'italic', fontSize: '0.85rem', color: '#3b82f6', fontFamily: 'monospace' }}>
                              {quote}
                            </p>
                          );
                        })()}
                      </div>
                      
                      {/* Shout back button */}
                      <button 
                        onClick={() => {
                          showToast(`Posted shoutback to ${selectedRival}: 'Acknowledge ME!'`);
                          setTimeout(() => {
                            showToast(`${selectedRival} responded: 'Words are cheap. Log more tonnage.'`);
                          }, 1500);
                        }}
                        style={{
                          alignSelf: 'flex-start',
                          background: 'transparent',
                          border: '1px solid rgba(59,130,246,0.3)',
                          color: '#3b82f6',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'monospace'
                        }}
                      >
                        ⚡ SEND SHOUTBACK ("ACKNOWLEDGE ME!")
                      </button>
                    </div>

                  </div>

                  {/* Rivals List Sidebar Column */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: '1 1 250px' }}>
                    {/* Add rival form */}
                    <div className="glass-panel" style={{ padding: '1.25rem' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.75rem' }}>Enter Competitor Tag</h4>
                      <form onSubmit={handleAddRival} style={{ display: 'flex', gap: '0.5rem' }}>
                        <input 
                          type="text" 
                          placeholder="Friend's username..."
                          value={rivalUsernameInput}
                          onChange={e => setRivalUsernameInput(e.target.value)}
                          style={{ flex: 1, padding: '6px 10px', background: 'rgba(39,39,42,0.6)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', borderRadius: '8px', fontSize: '0.8rem' }}
                        />
                        <button type="submit" className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                          Add
                        </button>
                      </form>
                    </div>

                    {/* Rivals scoreboard */}
                    <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 800 }}>Arena Standings</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        
                        {/* User item in list */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.15)', borderRadius: '8px' }}>
                          <div>
                            <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>You (Chief)</span>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)' }}>Daily Volume</span>
                          </div>
                          <span style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.9rem', color: 'var(--primary)' }}>
                            {totalVolume.toLocaleString()} kg
                          </span>
                        </div>

                        {/* Rivals item in list */}
                        {rivals.map((rival) => (
                          <div 
                            key={rival.name} 
                            onClick={() => setSelectedRival(rival.name)}
                            style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              padding: '8px', 
                              background: selectedRival === rival.name ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.02)', 
                              border: selectedRival === rival.name ? '1px solid rgba(59,130,246,0.3)' : '1px solid rgba(255,255,255,0.05)', 
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <div>
                              <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{rival.name}</span>
                              <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)' }}>Consistency: {rival.consistency}%</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color: '#3b82f6' }}>
                                {rival.volumeToday.toLocaleString()} kg
                              </span>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleRemoveRival(rival.name); }}
                                style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.2)', cursor: 'pointer' }}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}

                      </div>
                    </div>
                  </div>

                </div>
              </>
            )}
          </div>
        )}

            {activeTab === 'skills' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'slideUp 0.5s ease forwards' }}>
                
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fafafa', letterSpacing: '-0.02em' }}>RPG Skill Path Progression</h2>
                    <p style={{ fontSize: '0.65rem', color: '#52525b', fontFamily: 'monospace', marginTop: '2px', letterSpacing: '0.15em' }}>UNLOcK THEMED RANKS × RE-DESIGN TRIBAL TITLE</p>
                  </div>
                  <div style={{ background: 'rgba(251, 191, 36, 0.08)', border: '1px solid rgba(251, 191, 36, 0.3)', padding: '8px 16px', borderRadius: '12px', textAlign: 'right' }}>
                    <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: '#fbbf24', display: 'block', letterSpacing: '1px' }}>AVAILABLE SKILL POINTS</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fbbf24', fontFamily: 'monospace' }}>
                      {skillPoints} <span style={{ fontSize: '0.85rem' }}>SP</span>
                    </span>
                  </div>
                </div>

                {/* Skill Tree Diagram Grid */}
                <div className="glass-panel" style={{ padding: '3rem 2rem', background: 'radial-gradient(circle at 50% 50%, rgba(20, 20, 25, 0.6) 0%, rgba(9, 9, 11, 0.8) 100%)', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', overflow: 'hidden', minHeight: '450px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  
                  {/* Decorative background grids */}
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.01) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.01) 1px, transparent 1px)', backgroundSize: '20px 20px', pointerEvents: 'none' }} />

                  {/* Skills Grid Hierarchy */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', width: '100%', maxWidth: '600px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                    
                    {/* TIER 3 (God Mode) */}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <div 
                        onClick={() => purchaseSkill('undisputed_chief', 750, 'Undisputed Chief')}
                        style={{
                          width: '160px',
                          padding: '1rem',
                          background: unlockedSkills.includes('undisputed_chief') ? 'var(--primary)' : 'rgba(24, 24, 27, 0.8)',
                          border: unlockedSkills.includes('undisputed_chief') ? '2px solid #fff' : (unlockedSkills.includes('titan_grip') && unlockedSkills.includes('neuro_drive')) ? '2px dashed #fbbf24' : '2px solid rgba(255,255,255,0.05)',
                          borderRadius: '16px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          boxShadow: unlockedSkills.includes('undisputed_chief') ? '0 0 25px var(--primary)' : 'none',
                          transition: 'all 0.3s'
                        }}
                      >
                        <h4 style={{ fontWeight: 900, fontSize: '0.85rem', color: unlockedSkills.includes('undisputed_chief') ? '#fff' : '#fbbf24' }}>Undisputed Chief</h4>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cost: 750 SP</span>
                        <span style={{ display: 'block', fontSize: '0.55rem', color: '#fff', opacity: 0.6, marginTop: '8px' }}>Peak God Mode Prefix</span>
                      </div>
                    </div>

                    {/* TIER 2 (Advanced) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '2rem' }}>
                      {/* Left: Iron Will */}
                      <div 
                        onClick={() => purchaseSkill('iron_will', 300, 'Iron Will')}
                        style={{
                          width: '130px',
                          padding: '1rem',
                          background: unlockedSkills.includes('iron_will') ? 'rgba(251, 191, 36, 0.2)' : 'rgba(24, 24, 27, 0.8)',
                          border: unlockedSkills.includes('iron_will') ? '2px solid #fbbf24' : unlockedSkills.includes('titan_grip') ? '2px dashed #fbbf24' : '2px solid rgba(255,255,255,0.05)',
                          borderRadius: '16px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          boxShadow: unlockedSkills.includes('iron_will') ? '0 0 15px rgba(251,191,36,0.3)' : 'none',
                          transition: 'all 0.3s'
                        }}
                      >
                        <h4 style={{ fontWeight: 800, fontSize: '0.85rem' }}>Iron Will</h4>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cost: 300 SP</span>
                        <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: '8px' }}>"Indomitable" Prefix</span>
                      </div>

                      {/* Right: Apex Core */}
                      <div 
                        onClick={() => purchaseSkill('apex_core', 400, 'Apex Core')}
                        style={{
                          width: '130px',
                          padding: '1rem',
                          background: unlockedSkills.includes('apex_core') ? 'rgba(251, 191, 36, 0.2)' : 'rgba(24, 24, 27, 0.8)',
                          border: unlockedSkills.includes('apex_core') ? '2px solid #fbbf24' : unlockedSkills.includes('neuro_drive') ? '2px dashed #fbbf24' : '2px solid rgba(255,255,255,0.05)',
                          borderRadius: '16px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          boxShadow: unlockedSkills.includes('apex_core') ? '0 0 15px rgba(251,191,36,0.3)' : 'none',
                          transition: 'all 0.3s'
                        }}
                      >
                        <h4 style={{ fontWeight: 800, fontSize: '0.85rem' }}>Apex Core</h4>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cost: 400 SP</span>
                        <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: '8px' }}>"[Apex Mode]" Suffix</span>
                      </div>
                    </div>

                    {/* TIER 1 (Base) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '2rem' }}>
                      {/* Left: Titan Grip */}
                      <div 
                        onClick={() => purchaseSkill('titan_grip', 100, 'Titan Grip')}
                        style={{
                          width: '130px',
                          padding: '1rem',
                          background: unlockedSkills.includes('titan_grip') ? 'rgba(16, 185, 129, 0.15)' : 'rgba(24, 24, 27, 0.8)',
                          border: unlockedSkills.includes('titan_grip') ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.1)',
                          borderRadius: '16px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          boxShadow: unlockedSkills.includes('titan_grip') ? '0 0 15px rgba(16,185,129,0.3)' : 'none',
                          transition: 'all 0.3s'
                        }}
                      >
                        <h4 style={{ fontWeight: 800, fontSize: '0.85rem' }}>Titan Grip</h4>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cost: 100 SP</span>
                        <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: '8px' }}>"Titan-Grip" Prefix</span>
                      </div>

                      {/* Right: Neuro-Drive Override */}
                      <div 
                        onClick={() => purchaseSkill('neuro_drive', 150, 'Neuro-Drive')}
                        style={{
                          width: '130px',
                          padding: '1rem',
                          background: unlockedSkills.includes('neuro_drive') ? 'rgba(16, 185, 129, 0.15)' : 'rgba(24, 24, 27, 0.8)',
                          border: unlockedSkills.includes('neuro_drive') ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.1)',
                          borderRadius: '16px',
                          textAlign: 'center',
                          cursor: 'pointer',
                          boxShadow: unlockedSkills.includes('neuro_drive') ? '0 0 15px rgba(16,185,129,0.3)' : 'none',
                          transition: 'all 0.3s'
                        }}
                      >
                        <h4 style={{ fontWeight: 800, fontSize: '0.85rem' }}>Neuro-Drive</h4>
                        <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cost: 150 SP</span>
                        <span style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: '8px' }}>"(Neuro-Link)" Suffix</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {activeTab === 'form' && (
              <div style={{ animation: 'slideUp 0.5s ease forwards' }}>
                <AIFormAnalyzer />
              </div>
            )}
          </>
        )}
      </main>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)} style={{ display: 'flex', justifyContent: 'flex-end', padding: 0 }}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()} style={{ 
            height: '100vh', 
            width: '400px', 
            maxWidth: '100%',
            margin: 0, 
            borderRadius: '20px 0 0 20px',
            animation: 'slideInDrawer 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            overflowY: 'auto'
          }}>
            <div className="modal-header">
              <h2>{editingExercise ? 'Edit Set' : 'Log Exercise'}</h2>
              <button className="icon-btn" onClick={() => setIsModalOpen(false)}>
                <X size={26} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Exercise</label>
                {editingExercise ? (
                   <input 
                     type="text" 
                     className="form-control" 
                     value={formData.name}
                     disabled
                     style={{ opacity: 0.7 }}
                   />
                ) : (
                  <select
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={{ appearance: 'none', background: 'rgba(0,0,0,0.4)' }}
                  >
                    <option value="" disabled>Select an exercise...</option>
                    {library.map(lib => (
                      <option key={lib.id} value={lib.name}>{lib.name}</option>
                    ))}
                    <option value="Custom">Custom... (Type in name below)</option>
                  </select>
                )}
              </div>

              {!editingExercise && formData.name === 'Custom' && (
                 <div className="form-group" style={{ animation: 'fadeIn 0.3s ease' }}>
                 <label>Custom Exercise Name</label>
                 <input 
                   type="text" 
                   name="name"
                   className="form-control" 
                   placeholder="e.g. My Custom Lift"
                   onChange={(e) => setFormData({...formData, name: e.target.value})}
                   required
                 />
               </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label>Sets</label>
                  <input 
                    type="number" 
                    name="sets"
                    className="form-control" 
                    placeholder="0"
                    value={formData.sets}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Reps</label>
                  <input 
                    type="number" 
                    name="reps"
                    className="form-control" 
                    placeholder="0"
                    value={formData.reps}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input 
                    type="number" 
                    name="weight"
                    className="form-control" 
                    placeholder="0"
                    step="0.5"
                    value={formData.weight}
                    onChange={handleInputChange}
                    min="0"
                  />
                  {formData.name && (() => {
                    const last = exercises.find(ex => ex.name === formData.name);
                    if (last && readinessScore !== null && readinessScore < 70) {
                      const deloadW = Math.round(last.weight * 0.9 * 2) / 2;
                      return (
                        <span style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 700, display: 'block', marginTop: '6px', lineHeight: 1.2 }}>
                          ⚠️ Deload Suggested: {deloadW}kg (DRI is {readinessScore}%)
                        </span>
                      );
                    }
                    return null;
                  })()}
                </div>
                <div className="form-group">
                  <label>Duration (min)</label>
                  <input 
                    type="number" 
                    name="duration"
                    className="form-control" 
                    placeholder="0"
                    value={formData.duration}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingExercise ? 'Save Changes & Rest' : 'Save Set & Rest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <CheckCircle2 size={24} color="var(--primary)" />
          <span style={{ fontWeight: 500 }}>{toast}</span>
        </div>
      )}

      {/* AI Chatbot Widget */}
      <div className="chat-widget">
        {isChatOpen && (
          <div className="chat-window">
            <div className="chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '1.1rem' }}>
                <Activity size={22} color="var(--primary)" /> AI Coach
              </div>
              <button className="icon-btn" onClick={() => setIsChatOpen(false)}>
                <X size={22} />
              </button>
            </div>
            
            <div className="chat-messages">
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
                  <Dumbbell size={40} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                  <p style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Hi! I'm your AI Coach.</p>
                  <p style={{ fontSize: '0.9rem' }}>Ask me how to perform any exercise in your library, or ask for general fitness advice!</p>
                </div>
              )}
              {messages.map((m: any) => (
                <div key={m.id} className={`chat-message ${m.role === 'user' ? 'user' : 'assistant'}`}>
                  {m.content}
                </div>
              ))}
              {isChatLoading && (
                <div className="chat-message assistant" style={{ opacity: 0.7, fontStyle: 'italic' }}>Thinking...</div>
              )}
            </div>

            <form className="chat-input-form" onSubmit={handleChatSubmit}>
              <input 
                value={input}
                onChange={handleChatInputChange}
                placeholder="Ask about form or routines..."
              />
              <button type="submit" disabled={!(input || '').trim()}>
                <Send size={18} />
              </button>
            </form>
          </div>
        )}
        <button className="chat-button" onClick={() => setIsChatOpen(!isChatOpen)}>
          <MessageSquare size={26} />
        </button>
      </div>

      {/* GAMIFIED TRAINING FULLSCREEN OVERLAY */}
      {isGamifiedOverlayOpen && (
        <div className="fixed inset-0 z-50 flex flex-col font-sans transition-all duration-700" style={{ backgroundColor: gamifiedPhase === 'rest' ? '#030712' : '#09090b' }}>
          
          {/* Header Telemetry */}
          <div className="flex items-center justify-between p-6 border-b border-zinc-900 bg-black/50 z-10">
            <div>
              <span className="text-xs uppercase tracking-widest font-mono text-zinc-500 block mb-1">Live Density Timer</span>
              <div className={`text-4xl font-black font-mono tracking-tighter ${gamifiedActiveTimer > 4200 ? 'text-rose-500 animate-pulse' : 'text-zinc-100'}`}>
                {formatTime(gamifiedActiveTimer)}
              </div>
            </div>
            
            <div className="flex gap-8">
              <div className="w-32">
                <div className="flex justify-between text-[10px] font-mono mb-1 text-emerald-400">
                  <span>ANABOLIC</span><span>{data.testosteroneLevel}%</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${data.testosteroneLevel}%` }}></div>
                </div>
              </div>
              <div className="w-32">
                <div className="flex justify-between text-[10px] font-mono mb-1 text-rose-500">
                  <span>CORTISOL</span><span>{data.cortisolLevel}%</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div className={`h-full bg-rose-500 transition-all duration-1000 ${gamifiedActiveTimer > 4200 ? 'animate-pulse' : ''}`} style={{ width: `${data.cortisolLevel}%` }}></div>
                </div>
              </div>
            </div>
            
            <button onClick={() => setIsGamifiedOverlayOpen(false)} className="text-zinc-500 hover:text-zinc-100 transition-colors">
              <X size={32} />
            </button>
          </div>

          {/* Center Cadence Engine */}
          <div className="flex-1 relative flex items-center justify-center overflow-hidden">
            {gamifiedPhase === 'active' ? (
              <>
                {/* Visual Metronome */}
                <div className={`absolute rounded-full border-4 ${cadencePhase === 'eccentric' ? 'animate-eccentric' : 'animate-concentric'}`} style={{ width: '400px', height: '400px' }}></div>
                
                <div className="z-10 text-center flex flex-col items-center">
                  <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase mb-2">
                    {activeGamifiedRoutine?.name || "ROUTINE"}
                  </h2>
                  <div className={`text-xl md:text-2xl font-bold tracking-widest uppercase transition-colors duration-300 ${cadencePhase === 'eccentric' ? 'text-rose-500' : 'text-white'}`}>
                    {cadencePhase === 'eccentric' ? '3 SEC SLOW DESCENT' : '1 SEC EXPLOSION'}
                  </div>
                </div>
              </>
            ) : (
              <div className="z-10 text-center flex flex-col items-center">
                <h2 className="text-3xl font-black text-blue-500 tracking-widest uppercase mb-4 animate-pulse">RECOVERY MODE</h2>
                <div className="text-8xl font-mono font-black text-blue-100">{gamifiedRestTimer}</div>
                <button onClick={() => setGamifiedPhase('active')} className="mt-8 px-8 py-3 rounded-full bg-blue-900/50 border border-blue-500/50 text-blue-300 hover:bg-blue-500 hover:text-white transition-all font-bold tracking-widest uppercase text-sm">
                  Skip Rest
                </button>
              </div>
            )}
          </div>

          {/* Footer Controls */}
          {gamifiedPhase === 'active' && (
            <div className="p-8 flex justify-center z-10 bg-gradient-to-t from-black to-transparent">
              <button 
                onClick={() => setGamifiedPhase('rest')}
                className="w-full max-w-md bg-emerald-600 hover:bg-emerald-500 text-white font-black text-2xl py-6 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.5)] transition-all transform hover:-translate-y-1 hover:scale-[1.02] active:scale-95"
              >
                LOG SET
              </button>
            </div>
          )}
        </div>
      )}

      {/* THEME CUSTOMIZER FAB */}
      <button 
        onClick={() => setIsCustomizerOpen(true)}
        style={{
          position: 'fixed', bottom: '24px', left: '24px', zIndex: 100,
          background: 'rgba(220, 38, 38, 0.8)', backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)', color: 'white',
          padding: '12px', borderRadius: '50%', cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(0,0,0,0.5)', transition: 'transform 0.2s'
        }}
        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <Edit2 size={24} />
      </button>

      {/* THEME CUSTOMIZER MODAL */}
      {isCustomizerOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)'
        }} onClick={() => setIsCustomizerOpen(false)}>
          <div style={{
            background: 'rgba(24, 24, 27, 0.9)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '400px',
            color: 'white', fontFamily: 'monospace'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Theme Customizer</h2>
              <button onClick={() => setIsCustomizerOpen(false)} style={{ color: '#aaa', cursor: 'pointer', background: 'none', border: 'none' }}><X size={20} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '8px' }}>Background Image URL</label>
                <input 
                  type="text" 
                  value={themeBgUrl} 
                  onChange={e => saveTheme({ bgUrl: e.target.value })}
                  style={{ width: '100%', padding: '10px', background: '#000', border: '1px solid #333', color: '#fff', borderRadius: '8px' }}
                />
                <button onClick={() => saveTheme({ bgUrl: '/roman-bg.jpg' })} style={{ marginTop: '8px', fontSize: '10px', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}>
                  Reset to Tribal Chief
                </button>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '8px' }}>Primary Accent Color</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['#dc2626', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'].map(color => (
                    <button 
                      key={color}
                      onClick={() => saveTheme({ accentColor: color })}
                      style={{ 
                        width: '32px', height: '32px', borderRadius: '50%', backgroundColor: color, 
                        border: themeAccentColor === color ? '2px solid white' : '2px solid transparent', cursor: 'pointer' 
                      }}
                    />
                  ))}
                  <input 
                    type="color" 
                    value={themeAccentColor} 
                    onChange={e => saveTheme({ accentColor: e.target.value })}
                    style={{ width: '32px', height: '32px', border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '8px' }}>Overlay Tint Color</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['#000000', '#166534', '#1e3a8a', '#4c1d95', '#dc2626'].map(color => (
                    <button 
                      key={color}
                      onClick={() => saveTheme({ tintColor: color })}
                      style={{ 
                        width: '32px', height: '32px', borderRadius: '50%', backgroundColor: color, 
                        border: themeTintColor === color ? '2px solid white' : '2px solid transparent', cursor: 'pointer' 
                      }}
                    />
                  ))}
                  <input 
                    type="color" 
                    value={themeTintColor} 
                    onChange={e => saveTheme({ tintColor: e.target.value })}
                    style={{ width: '32px', height: '32px', border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', fontSize: '12px', color: '#888', marginBottom: '8px', justifyContent: 'space-between' }}>
                  <span>Overlay Opacity</span>
                  <span>{themeTintOpacity}</span>
                </label>
                <input 
                  type="range" min="0" max="1" step="0.05" 
                  value={themeTintOpacity} 
                  onChange={e => saveTheme({ tintOpacity: parseFloat(e.target.value) })}
                  style={{ width: '100%', accentColor: '#dc2626' }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', fontSize: '12px', color: '#888', marginBottom: '8px', justifyContent: 'space-between' }}>
                  <span>Background Blur</span>
                  <span>{themeBlur}px</span>
                </label>
                <input 
                  type="range" min="0" max="20" step="1" 
                  value={themeBlur} 
                  onChange={e => saveTheme({ blur: parseInt(e.target.value) })}
                  style={{ width: '100%', accentColor: '#dc2626' }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {isGoalModalOpen && (
        <div className="modal-overlay" onClick={() => setIsGoalModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <h2>Set Your Prime Directive</h2>
            <form onSubmit={handleGoalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Prime Directive Focus</label>
                <input 
                  type="text" 
                  list="goal-presets"
                  value={goalFormData.name}
                  onChange={e => setGoalFormData({...goalFormData, name: e.target.value})}
                  className="form-control"
                  placeholder="e.g. Cut, Bulk, or Summer Shred"
                  required
                />
                <datalist id="goal-presets">
                  <option value="Aggressive Cut" />
                  <option value="Lean Bulk" />
                  <option value="Body Recomposition" />
                  <option value="Summer Shred" />
                  <option value="Strength Block" />
                </datalist>
              </div>
              <div className="form-group">
                <label>Target Date</label>
                <input 
                  type="date" 
                  value={goalFormData.target_date}
                  onChange={e => setGoalFormData({...goalFormData, target_date: e.target.value})}
                  className="form-control"
                  required
                />
              </div>
              <div className="modal-actions" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsGoalModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Activate Directive</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {voiceInputFallbackOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex',
          alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)'
        }} onClick={() => setVoiceInputFallbackOpen(false)}>
          <div style={{
            background: 'rgba(9, 9, 11, 0.95)', border: '1px solid rgba(220, 38, 38, 0.3)',
            borderRadius: '20px', padding: '30px', width: '90%', maxWidth: '450px',
            color: '#fff', fontFamily: 'monospace', boxShadow: '0 0 30px rgba(220,38,38,0.15)'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}><Mic size={20} /> Voice Log Command Console</h2>
              <button onClick={() => setVoiceInputFallbackOpen(false)} style={{ color: '#aaa', cursor: 'pointer', background: 'none', border: 'none' }}><X size={20} /></button>
            </div>
            
            <p style={{ fontSize: '0.75rem', color: '#71717a', marginBottom: '1.5rem', lineHeight: 1.4 }}>
              Enter voice parsing commands here. 
              Syntax: <code style={{ color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '2px 4px', borderRadius: '4px' }}>log [exercise] [weight] kilos [reps] reps</code>
              <br />
              Example: <code style={{ color: '#10b981' }}>log Squats 100 kilos 8 reps</code>
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (voiceFallbackText.trim()) {
                processVoiceCommand(voiceFallbackText);
                setVoiceFallbackText('');
                setVoiceInputFallbackOpen(false);
              }
            }} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <input 
                type="text" 
                placeholder="Enter command..."
                value={voiceFallbackText}
                onChange={e => setVoiceFallbackText(e.target.value)}
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  background: '#000', 
                  border: '1px solid rgba(220, 38, 38, 0.3)', 
                  color: '#10b981', 
                  borderRadius: '8px',
                  fontFamily: 'monospace',
                  outline: 'none',
                  fontSize: '0.9rem'
                }}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setVoiceInputFallbackOpen(false)} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid #333', color: '#aaa', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem' }}>Cancel</button>
                <button type="submit" style={{ padding: '8px 16px', background: '#dc2626', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>Execute Command</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
