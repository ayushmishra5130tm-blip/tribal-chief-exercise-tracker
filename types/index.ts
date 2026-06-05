export interface Exercise {
  id: string;
  zone: 'cranial_cervical' | 'upper_push' | 'upper_pull' | 'lower_body' | 'daily_arms_abs';
  bodyPart: string;
  targetMuscle: string;
  exerciseName: string;
  exerciseKey: string;
  equipmentUsed: string;
  executionGuide: string;
  isDaily: boolean;
  defaultSets: number;
  defaultReps: string;
}

export interface Meal {
  id: string;
  dayType: 'pure_veg' | 'egg_rotation';
  mealNumber: number;
  mealName: string;
  ingredients: string[];
  purposeMacro: string;
  timingWindow?: string;
}

export interface Restriction {
  name: string;
  reason: string;
}

export interface RestrictionsList {
  title: string;
  items: Restriction[];
}

export interface HormoneOptimization {
  id?: string;
  hormone_name: string;
  type: 'anabolic' | 'catabolic';
  biological_function: string;
  exercise_trigger: string;
  diet_trigger: string;
  target_metric: string;
}
