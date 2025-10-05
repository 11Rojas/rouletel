// Análisis de Patrones Fijos para Recomendaciones
export interface PatternSequence {
  numbers: number[];
  frequency: number;
  lastSeen?: string;
  confidence: number;
}

export interface PatternMatch {
  sequence: number[];
  matchScore: number;
  recommendedNumbers: number[];
  patternType: 'fixed' | 'variable' | 'mixed';
}

// Patrones fijos identificados de los datos proporcionados por el usuario
export const FIXED_PATTERNS: PatternSequence[] = [
  // Patrones principales identificados
  { numbers: [15, 24, 33, 29, 26], frequency: 3, confidence: 0.95 },
  { numbers: [0, 27, 9, 3, 5, 6], frequency: 2, confidence: 0.9 },
  { numbers: [0, 22, 33, 11, 14], frequency: 2, confidence: 0.9 },
  { numbers: [0, 28, 11, 14], frequency: 2, confidence: 0.85 },
  { numbers: [0, 13, 28, 34], frequency: 1, confidence: 0.8 },
  { numbers: [0, 23, 17, 2, 3, 15], frequency: 1, confidence: 0.8 },
  { numbers: [0, 21, 2, 19, 24, 25, 10, 9], frequency: 1, confidence: 0.8 },
  { numbers: [0, 32, 1, 26, 29, 24, 12, 3, 21, 33, 15, 17, 34, 20], frequency: 1, confidence: 0.85 },

  // Patrones de 2 números más frecuentes
  { numbers: [0, 27], frequency: 8, confidence: 0.9 },
  { numbers: [0, 22], frequency: 6, confidence: 0.85 },
  { numbers: [0, 28], frequency: 7, confidence: 0.85 },
  { numbers: [0, 13], frequency: 5, confidence: 0.8 },
  { numbers: [0, 23], frequency: 4, confidence: 0.75 },
  { numbers: [0, 21], frequency: 6, confidence: 0.8 },
  { numbers: [0, 32], frequency: 5, confidence: 0.8 },
  { numbers: [0, 1], frequency: 4, confidence: 0.75 },
  { numbers: [0, 4], frequency: 3, confidence: 0.7 },
  { numbers: [0, 2], frequency: 4, confidence: 0.75 },
  { numbers: [0, 3], frequency: 5, confidence: 0.8 },
  { numbers: [0, 5], frequency: 3, confidence: 0.7 },
  { numbers: [0, 6], frequency: 4, confidence: 0.75 },
  { numbers: [0, 7], frequency: 2, confidence: 0.65 },
  { numbers: [0, 8], frequency: 3, confidence: 0.7 },
  { numbers: [0, 9], frequency: 6, confidence: 0.8 },
  { numbers: [0, 10], frequency: 4, confidence: 0.75 },
  { numbers: [0, 11], frequency: 3, confidence: 0.7 },
  { numbers: [0, 12], frequency: 4, confidence: 0.75 },
  { numbers: [0, 14], frequency: 3, confidence: 0.7 },
  { numbers: [0, 15], frequency: 5, confidence: 0.8 },
  { numbers: [0, 16], frequency: 2, confidence: 0.65 },
  { numbers: [0, 17], frequency: 4, confidence: 0.75 },
  { numbers: [0, 18], frequency: 3, confidence: 0.7 },
  { numbers: [0, 19], frequency: 3, confidence: 0.7 },
  { numbers: [0, 20], frequency: 4, confidence: 0.75 },
  { numbers: [0, 24], frequency: 5, confidence: 0.8 },
  { numbers: [0, 25], frequency: 3, confidence: 0.7 },
  { numbers: [0, 26], frequency: 4, confidence: 0.75 },
  { numbers: [0, 29], frequency: 4, confidence: 0.75 },
  { numbers: [0, 30], frequency: 3, confidence: 0.7 },
  { numbers: [0, 31], frequency: 3, confidence: 0.7 },
  { numbers: [0, 33], frequency: 5, confidence: 0.8 },
  { numbers: [0, 34], frequency: 4, confidence: 0.75 },
  { numbers: [0, 35], frequency: 2, confidence: 0.65 },
  { numbers: [0, 36], frequency: 3, confidence: 0.7 },

  // Patrones de 3 números
  { numbers: [1, 4, 6], frequency: 2, confidence: 0.8 },
  { numbers: [1, 26, 20], frequency: 2, confidence: 0.8 },
  { numbers: [1, 7, 5], frequency: 2, confidence: 0.8 },
  { numbers: [1, 20, 33], frequency: 2, confidence: 0.8 },
  { numbers: [2, 17, 35], frequency: 2, confidence: 0.8 },
  { numbers: [2, 19, 24], frequency: 2, confidence: 0.8 },
  { numbers: [2, 15, 30], frequency: 2, confidence: 0.8 },
  { numbers: [2, 21, 24], frequency: 2, confidence: 0.8 },
  { numbers: [3, 21, 18], frequency: 2, confidence: 0.8 },
  { numbers: [3, 15, 23], frequency: 3, confidence: 0.85 },
  { numbers: [4, 1, 6], frequency: 2, confidence: 0.8 },
  { numbers: [4, 32, 11], frequency: 2, confidence: 0.8 },
  { numbers: [4, 12, 17], frequency: 2, confidence: 0.8 },
  { numbers: [4, 20, 12], frequency: 2, confidence: 0.8 },
  { numbers: [4, 10, 21], frequency: 2, confidence: 0.8 },
  { numbers: [4, 7, 1], frequency: 2, confidence: 0.8 },
  { numbers: [5, 7, 4], frequency: 2, confidence: 0.8 },
  { numbers: [5, 27, 3], frequency: 2, confidence: 0.8 },
  { numbers: [5, 18, 9], frequency: 2, confidence: 0.8 },
  { numbers: [6, 10, 14], frequency: 2, confidence: 0.8 },
  { numbers: [6, 4, 1], frequency: 2, confidence: 0.8 },
  { numbers: [6, 18, 33], frequency: 2, confidence: 0.8 },
  { numbers: [6, 34, 21], frequency: 2, confidence: 0.8 },
  { numbers: [6, 35, 23], frequency: 2, confidence: 0.8 },
  { numbers: [7, 4, 5], frequency: 2, confidence: 0.8 },
  { numbers: [7, 15, 34], frequency: 2, confidence: 0.8 },
  { numbers: [8, 19, 29], frequency: 2, confidence: 0.8 },
  { numbers: [8, 15, 12], frequency: 2, confidence: 0.8 },
  { numbers: [8, 29, 12], frequency: 2, confidence: 0.8 },
  { numbers: [8, 19, 33], frequency: 2, confidence: 0.8 },
  { numbers: [9, 5, 12], frequency: 2, confidence: 0.8 },
  { numbers: [9, 25, 24], frequency: 2, confidence: 0.8 },
  { numbers: [9, 22, 20], frequency: 2, confidence: 0.8 },
  { numbers: [9, 25, 22], frequency: 2, confidence: 0.8 },
  { numbers: [9, 22, 30], frequency: 2, confidence: 0.8 },
  { numbers: [10, 24, 25], frequency: 2, confidence: 0.8 },
  { numbers: [10, 6, 22], frequency: 2, confidence: 0.8 },
  { numbers: [11, 22, 33], frequency: 2, confidence: 0.8 },
  { numbers: [11, 32, 4], frequency: 2, confidence: 0.8 },
  { numbers: [11, 14, 28], frequency: 2, confidence: 0.8 },
  { numbers: [12, 8, 29], frequency: 2, confidence: 0.8 },
  { numbers: [12, 3, 24], frequency: 2, confidence: 0.8 },
  { numbers: [12, 8, 15], frequency: 2, confidence: 0.8 },
  { numbers: [12, 4, 27], frequency: 2, confidence: 0.8 },
  { numbers: [12, 15, 17], frequency: 2, confidence: 0.8 },
  { numbers: [12, 26, 20], frequency: 2, confidence: 0.8 },
  { numbers: [13, 34, 21], frequency: 2, confidence: 0.8 },
  { numbers: [13, 17, 36], frequency: 2, confidence: 0.8 },
  { numbers: [13, 28, 22], frequency: 2, confidence: 0.8 },
  { numbers: [14, 6, 22], frequency: 2, confidence: 0.8 },
  { numbers: [14, 11, 28], frequency: 2, confidence: 0.8 },
  { numbers: [15, 3, 23], frequency: 2, confidence: 0.8 },
  { numbers: [15, 7, 34], frequency: 2, confidence: 0.8 },
  { numbers: [15, 8, 26], frequency: 2, confidence: 0.8 },
  { numbers: [15, 33, 17], frequency: 2, confidence: 0.8 },
  { numbers: [15, 33, 17], frequency: 2, confidence: 0.8 },
  { numbers: [15, 31, 36], frequency: 2, confidence: 0.8 },
  { numbers: [16, 18, 28], frequency: 2, confidence: 0.8 },
  { numbers: [16, 18, 33], frequency: 2, confidence: 0.8 },
  { numbers: [17, 28, 36], frequency: 2, confidence: 0.8 },
  { numbers: [17, 4, 27], frequency: 2, confidence: 0.8 },
  { numbers: [17, 35, 2], frequency: 2, confidence: 0.8 },
  { numbers: [17, 23, 0], frequency: 2, confidence: 0.8 },
  { numbers: [18, 16, 22], frequency: 2, confidence: 0.8 },
  { numbers: [18, 16, 12], frequency: 2, confidence: 0.8 },
  { numbers: [18, 16, 6], frequency: 2, confidence: 0.8 },
  { numbers: [19, 8, 33], frequency: 2, confidence: 0.8 },
  { numbers: [19, 30, 8], frequency: 2, confidence: 0.8 },
  { numbers: [20, 1, 4], frequency: 2, confidence: 0.8 },
  { numbers: [20, 22, 25], frequency: 2, confidence: 0.8 },
  { numbers: [20, 26, 15], frequency: 2, confidence: 0.8 },
  { numbers: [20, 9, 1], frequency: 2, confidence: 0.8 },
  { numbers: [21, 34, 6], frequency: 2, confidence: 0.8 },
  { numbers: [21, 0, 32], frequency: 2, confidence: 0.8 },
  { numbers: [21, 0, 10], frequency: 2, confidence: 0.8 },
  { numbers: [22, 30, 9], frequency: 2, confidence: 0.8 },
  { numbers: [22, 10, 14], frequency: 2, confidence: 0.8 },
  { numbers: [22, 11, 0], frequency: 2, confidence: 0.8 },
  { numbers: [23, 15, 17], frequency: 2, confidence: 0.8 },
  { numbers: [23, 6, 35], frequency: 2, confidence: 0.8 },
  { numbers: [23, 34, 32], frequency: 2, confidence: 0.8 },
  { numbers: [24, 10, 25], frequency: 2, confidence: 0.8 },
  { numbers: [24, 12, 3], frequency: 2, confidence: 0.8 },
  { numbers: [25, 10, 9], frequency: 2, confidence: 0.8 },
  { numbers: [25, 1, 27], frequency: 2, confidence: 0.8 },
  { numbers: [26, 0, 32], frequency: 2, confidence: 0.8 },
  { numbers: [26, 1, 20], frequency: 2, confidence: 0.8 },
  { numbers: [27, 4, 12], frequency: 2, confidence: 0.8 },
  { numbers: [27, 0, 9], frequency: 2, confidence: 0.8 },
  { numbers: [28, 13, 12], frequency: 2, confidence: 0.8 },
  { numbers: [28, 17, 13], frequency: 2, confidence: 0.8 },
  { numbers: [28, 11, 14], frequency: 2, confidence: 0.8 },
  { numbers: [29, 0, 32], frequency: 2, confidence: 0.8 },
  { numbers: [29, 8, 12], frequency: 2, confidence: 0.8 },
  { numbers: [30, 22, 9], frequency: 2, confidence: 0.8 },
  { numbers: [30, 31, 36], frequency: 2, confidence: 0.8 },
  { numbers: [30, 19, 8], frequency: 2, confidence: 0.8 },
  { numbers: [31, 36, 30], frequency: 2, confidence: 0.8 },
  { numbers: [31, 1, 6], frequency: 2, confidence: 0.8 },
  { numbers: [32, 0, 26], frequency: 2, confidence: 0.8 },
  { numbers: [32, 11, 4], frequency: 2, confidence: 0.8 },
  { numbers: [33, 15, 17], frequency: 2, confidence: 0.8 },
  { numbers: [33, 35, 19], frequency: 2, confidence: 0.8 },
  { numbers: [33, 15, 17], frequency: 2, confidence: 0.8 },
  { numbers: [33, 26, 17], frequency: 2, confidence: 0.8 },
  { numbers: [34, 6, 21], frequency: 2, confidence: 0.8 },
  { numbers: [34, 7, 29], frequency: 2, confidence: 0.8 },
  { numbers: [34, 32, 23], frequency: 2, confidence: 0.8 },
  { numbers: [35, 19, 8], frequency: 2, confidence: 0.8 },
  { numbers: [35, 17, 2], frequency: 2, confidence: 0.8 },
  { numbers: [36, 31, 30], frequency: 2, confidence: 0.8 },
  { numbers: [36, 9, 30], frequency: 2, confidence: 0.8 },
  { numbers: [36, 2, 21], frequency: 2, confidence: 0.8 },
  { numbers: [36, 17, 13], frequency: 2, confidence: 0.8 },
  { numbers: [36, 6, 13], frequency: 2, confidence: 0.8 }
];

// Números que aparecen frecuentemente en los patrones (basado en los datos proporcionados)
export const FREQUENT_PATTERN_NUMBERS = {
  '0': 45,    // Aparece en casi todos los patrones
  '15': 18,   // Muy frecuente
  '24': 15,   // Muy frecuente
  '33': 20,   // Muy frecuente
  '29': 12,   // Frecuente
  '26': 14,   // Frecuente
  '27': 10,   // Moderadamente frecuente
  '9': 12,    // Frecuente
  '3': 11,    // Frecuente
  '5': 8,     // Moderadamente frecuente
  '6': 10,    // Frecuente
  '22': 9,    // Moderadamente frecuente
  '11': 8,    // Moderadamente frecuente
  '14': 7,    // Moderadamente frecuente
  '28': 8,    // Moderadamente frecuente
  '13': 6,    // Moderadamente frecuente
  '34': 9,    // Moderadamente frecuente
  '23': 7,    // Moderadamente frecuente
  '17': 8,    // Moderadamente frecuente
  '2': 6,     // Moderadamente frecuente
  '21': 9,    // Moderadamente frecuente
  '19': 6,    // Moderadamente frecuente
  '25': 6,    // Moderadamente frecuente
  '10': 6,    // Moderadamente frecuente
  '32': 8,    // Moderadamente frecuente
  '1': 6,     // Moderadamente frecuente
  '12': 7,    // Moderadamente frecuente
  '20': 6,    // Moderadamente frecuente
  '4': 7,     // Moderadamente frecuente
  '7': 5,     // Moderadamente frecuente
  '8': 6,     // Moderadamente frecuente
  '16': 4,    // Poco frecuente
  '18': 5,    // Moderadamente frecuente
  '30': 5,    // Moderadamente frecuente
  '31': 4,    // Poco frecuente
  '35': 4,    // Poco frecuente
  '36': 5     // Moderadamente frecuente
};

// Función para analizar patrones en los datos históricos
export function analyzePatterns(historicalData: any[]): PatternMatch[] {
  const matches: PatternMatch[] = [];
  
  // Analizar cada patrón fijo
  FIXED_PATTERNS.forEach(pattern => {
    const recentData = historicalData.slice(-20); // Últimos 20 registros
    let matchCount = 0;
    
    // Buscar coincidencias del patrón en los datos recientes
    for (let i = 0; i <= recentData.length - pattern.numbers.length; i++) {
      const sequence = recentData.slice(i, i + pattern.numbers.length).map(entry => entry.number);
      
      if (arraysEqual(sequence, pattern.numbers)) {
        matchCount++;
      }
    }
    
    if (matchCount > 0) {
      const matchScore = (matchCount / pattern.frequency) * pattern.confidence;
      const recommendedNumbers = getNextNumbersInPattern(pattern.numbers, historicalData);
      
      matches.push({
        sequence: pattern.numbers,
        matchScore,
        recommendedNumbers,
        patternType: pattern.numbers.length <= 2 ? 'fixed' : 
                    pattern.numbers.length <= 4 ? 'variable' : 'mixed'
      });
    }
  });
  
  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

// Función para obtener los siguientes números en un patrón
function getNextNumbersInPattern(pattern: number[], historicalData: any[]): number[] {
  const recommendations: number[] = [];
  
  // Obtener números que han salido en los últimos 5 sorteos para excluirlos
  const recentNumbers = historicalData.slice(-5).map(entry => entry.number);
  
  // Buscar patrones que continúen la secuencia actual
  FIXED_PATTERNS.forEach(fixedPattern => {
    // Verificar si el patrón actual coincide con el inicio de un patrón más largo
    if (fixedPattern.numbers.length > pattern.length) {
      const patternStart = fixedPattern.numbers.slice(0, pattern.length);
      if (arraysEqual(pattern, patternStart)) {
        // El siguiente número sería el que sigue en la secuencia
        const nextNumber = fixedPattern.numbers[pattern.length];
        if (nextNumber !== undefined && !recentNumbers.includes(nextNumber)) {
          recommendations.push(nextNumber);
        }
      }
    }
  });
  
  // Si no hay patrones específicos, buscar números que frecuentemente siguen al último número del patrón
  if (recommendations.length === 0) {
    const lastNumber = pattern[pattern.length - 1];
    
    // Buscar qué números frecuentemente aparecen después del último número
    const nextNumbersFrequency: Record<number, number> = {};
    
    FIXED_PATTERNS.forEach(fixedPattern => {
      for (let i = 0; i < fixedPattern.numbers.length - 1; i++) {
        if (fixedPattern.numbers[i] === lastNumber) {
          const nextNum = fixedPattern.numbers[i + 1];
          if (!recentNumbers.includes(nextNum)) {
            nextNumbersFrequency[nextNum] = (nextNumbersFrequency[nextNum] || 0) + fixedPattern.confidence;
          }
        }
      }
    });
    
    // Ordenar por frecuencia y tomar los mejores
    const sortedNextNumbers = Object.entries(nextNumbersFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([num]) => parseInt(num));
    
    recommendations.push(...sortedNextNumbers);
  }
  
  // Si aún no hay recomendaciones, usar números frecuentes que no hayan salido recientemente
  if (recommendations.length === 0) {
    const frequentNumbers = Object.entries(FREQUENT_PATTERN_NUMBERS)
      .sort(([,a], [,b]) => b - a)
      .map(([num]) => parseInt(num))
      .filter(num => !recentNumbers.includes(num))
      .slice(0, 5);
    
    recommendations.push(...frequentNumbers);
  }
  
  return Array.from(new Set(recommendations)); // Eliminar duplicados
}

// Función auxiliar para comparar arrays
function arraysEqual(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((val, index) => val === b[index]);
}

// Función para obtener recomendaciones basadas en patrones
export function getPatternBasedRecommendations(historicalData: any[]): {
  recommendedNumbers: number[];
  patternMatches: PatternMatch[];
  confidence: number;
} {
  const patternMatches = analyzePatterns(historicalData);
  const allRecommendations = patternMatches.flatMap(match => match.recommendedNumbers);
  
  // Obtener números que han salido en los últimos 3 sorteos para excluirlos
  const recentNumbers = historicalData.slice(-3).map(entry => entry.number);
  
  // Contar frecuencia de cada número recomendado, excluyendo números recientes
  const numberFrequency = allRecommendations.reduce((acc, num) => {
    if (!recentNumbers.includes(num)) {
      acc[num] = (acc[num] || 0) + 1;
    }
    return acc;
  }, {} as Record<number, number>);
  
  // Si no hay suficientes recomendaciones, agregar números frecuentes que no hayan salido
  if (Object.keys(numberFrequency).length < 5) {
    const frequentNumbers = Object.entries(FREQUENT_PATTERN_NUMBERS)
      .sort(([,a], [,b]) => b - a)
      .map(([num]) => parseInt(num))
      .filter(num => !recentNumbers.includes(num))
      .slice(0, 10);
    
    frequentNumbers.forEach(num => {
      if (!numberFrequency[num]) {
        numberFrequency[num] = 1;
      }
    });
  }
  
  // Ordenar por frecuencia y tomar los más recomendados
  const recommendedNumbers = Object.entries(numberFrequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([num]) => parseInt(num));
  
  const confidence = patternMatches.length > 0 ? 
    patternMatches.reduce((sum, match) => sum + match.matchScore, 0) / patternMatches.length : 0;
  
  return {
    recommendedNumbers,
    patternMatches: patternMatches.slice(0, 5), // Top 5 matches
    confidence
  };
}
