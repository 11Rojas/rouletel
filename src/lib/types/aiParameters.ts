// Tipos para parámetros personalizados de IA
export interface AIParameters {
  // Parámetros de análisis
  analysisDepth: 'shallow' | 'medium' | 'deep';
  patternWeight: number; // 0.1 - 1.0
  frequencyWeight: number; // 0.1 - 1.0
  trendWeight: number; // 0.1 - 1.0
  
  // Parámetros de exclusión
  excludeRecentDays: number; // días a excluir
  excludeSameDay: boolean;
  excludeLastNumbers: number[]; // números específicos a excluir
  
  // Parámetros de recomendación
  maxRecommendations: number; // 1-20
  minConfidence: number; // 0.1 - 1.0
  focusOnPatterns: boolean;
  considerFrequency: boolean;
  considerTrends: boolean;
  
  // Parámetros de algoritmo personalizado
  customAlgorithm: string;
  customPatterns: string[];
  customRules: string[];
  
  // Parámetros de análisis temporal
  timeWindow: number; // días de análisis
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'all';
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday' | 'all';
  
  // Parámetros de temperatura de IA
  temperature: number; // 0.1 - 1.0
  creativity: 'conservative' | 'balanced' | 'aggressive';
  
  // Parámetros de validación
  validatePatterns: boolean;
  crossValidate: boolean;
  useHistoricalValidation: boolean;
}

// Parámetros por defecto
export const DEFAULT_AI_PARAMETERS: AIParameters = {
  analysisDepth: 'medium',
  patternWeight: 0.7,
  frequencyWeight: 0.5,
  trendWeight: 0.3,
  excludeRecentDays: 3,
  excludeSameDay: true,
  excludeLastNumbers: [],
  maxRecommendations: 8,
  minConfidence: 0.6,
  focusOnPatterns: true,
  considerFrequency: true,
  considerTrends: true,
  customAlgorithm: '',
  customPatterns: [],
  customRules: [],
  timeWindow: 30,
  timeOfDay: 'all',
  dayOfWeek: 'all',
  temperature: 0.7,
  creativity: 'balanced',
  validatePatterns: true,
  crossValidate: false,
  useHistoricalValidation: true
};

// Presets de parámetros
export const AI_PARAMETER_PRESETS = {
  conservative: {
    ...DEFAULT_AI_PARAMETERS,
    analysisDepth: 'deep' as const,
    patternWeight: 0.8,
    frequencyWeight: 0.7,
    trendWeight: 0.2,
    minConfidence: 0.8,
    creativity: 'conservative' as const,
    temperature: 0.3
  },
  
  balanced: {
    ...DEFAULT_AI_PARAMETERS,
    analysisDepth: 'medium' as const,
    patternWeight: 0.6,
    frequencyWeight: 0.5,
    trendWeight: 0.4,
    minConfidence: 0.6,
    creativity: 'balanced' as const,
    temperature: 0.7
  },
  
  aggressive: {
    ...DEFAULT_AI_PARAMETERS,
    analysisDepth: 'shallow' as const,
    patternWeight: 0.4,
    frequencyWeight: 0.3,
    trendWeight: 0.6,
    minConfidence: 0.4,
    creativity: 'aggressive' as const,
    temperature: 0.9
  },
  
  patternFocused: {
    ...DEFAULT_AI_PARAMETERS,
    analysisDepth: 'deep' as const,
    patternWeight: 0.9,
    frequencyWeight: 0.2,
    trendWeight: 0.1,
    focusOnPatterns: true,
    considerFrequency: false,
    considerTrends: false,
    minConfidence: 0.7
  },
  
  frequencyFocused: {
    ...DEFAULT_AI_PARAMETERS,
    analysisDepth: 'medium' as const,
    patternWeight: 0.2,
    frequencyWeight: 0.9,
    trendWeight: 0.2,
    focusOnPatterns: false,
    considerFrequency: true,
    considerTrends: false,
    minConfidence: 0.6
  }
};
