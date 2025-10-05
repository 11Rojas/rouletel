'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Clock, Target, Brain } from 'lucide-react';
import { useNumbers, useStats } from '@/lib/hooks/useNumbers';
import { getPatternBasedRecommendations } from '@/lib/utils/patternAnalysis';
import { getGeminiRecommendations, GeminiAnalysis, AIParameters } from '@/lib/services/geminiService';
import AIParameterConfig from './AIParameterConfig';
import LotterlySyncStatus from './LotterlySyncStatus';

interface HistoryItem { 
  _id: string;
  number: number;
  animal: string;
  roulette: string;
  date: string;
  time: string;
  sorteo: string;
  createdAt: string;
  updatedAt: string;
}
interface FrequencyAnalysisProps {
  selectedRoulette: string;
  results?: number[];
  daysData?: { [key: number]: number };
  historyData?: HistoryItem[];
}

export default function FrequencyAnalysis({ selectedRoulette, results = [], daysData = {}, historyData = [] }: FrequencyAnalysisProps) {
  // Hooks de la API
  const { numbers: apiNumbers, loading: numbersLoading, error: numbersError } = useNumbers(selectedRoulette, 100);
  const { stats: apiStats, loading: statsLoading, error: statsError } = useStats(selectedRoulette, 14);
  
  // Estado local para datos procesados
  const [processedResults, setProcessedResults] = useState<number[]>([]);
  const [processedDaysData, setProcessedDaysData] = useState<{ [key: number]: number }>({});
  
  // Estado para análisis de Gemini AI
  const [geminiAnalysis, setGeminiAnalysis] = useState<GeminiAnalysis | null>(null);
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  
  // Estado para parámetros de IA
  const [aiParameters, setAiParameters] = useState<AIParameters>({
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
  });
  
  const animalNames = [
    'Delfín', 'Carnero', 'Toro', 'Ciempiés', 'Alacrán', 'León', 'Rana', 'Perico',
    'Ratón', 'Águila', 'Tigre', 'Gato', 'Caballo', 'Mono', 'Paloma', 'Zorro',
    'Oso', 'Pavo', 'Burro', 'Chivo', 'Cochino', 'Gallo', 'Camello', 'Cebra',
    'Iguana', 'Gallina', 'Vaca', 'Perro', 'Zamuro', 'Elefante', 'Caimán', 'Lapa',
    'Águila', 'Pescado', 'Venado', 'Pantera', 'Culebra', 'Ballena' // 36 = Ballena (00)
  ];

  // Procesar datos de la API
  useEffect(() => {
    if (apiNumbers && apiNumbers.length > 0) {
      // Convertir datos de la API a formato local
      const numbers = apiNumbers.map(num => num.number);
      setProcessedResults(numbers);
      
      // Calcular días desde última aparición
      const daysData: { [key: number]: number } = {};
      for (let i = 0; i <= 37; i++) {
        const lastIndex = numbers.lastIndexOf(i);
        if (lastIndex === -1) {
          daysData[i] = 999; // Never appeared
        } else {
          const daysSince = numbers.length - lastIndex - 1;
          // Validar que no sea infinito o negativo
          daysData[i] = isFinite(daysSince) && daysSince >= 0 ? daysSince : 999;
        }
      }
      setProcessedDaysData(daysData);
    } else if (results.length > 0) {
      // Usar datos locales como fallback
      setProcessedResults(results);
      setProcessedDaysData(daysData);
    }
  }, [apiNumbers, results, daysData]);

  // Roulette groups
  const rouletteGroups = {
    A: [35, 14, 2, 0, 28, 9, 26],
    B: [30, 11, 7, 20, 32, 17],
    C: [5, 22, 34, 15, 3, 24],
    D: [36, 13, 1, 0, 27, 10, 25], // Note: using 36 instead of 00
    E: [29, 12, 8, 19, 31, 18],
    F: [6, 21, 33, 16, 4, 23]
  };

  // Function to get group for a number
  const getGroupForNumber = (number: number): string => {
    for (const [group, numbers] of Object.entries(rouletteGroups)) {
      if (numbers.includes(number)) {
        return group;
      }
    }
    return '-';
  };

  // Get group colors
  const getGroupColor = (group: string) => {
    const colors = {
      A: 'bg-red-600',
      B: 'bg-blue-600', 
      C: 'bg-green-600',
      D: 'bg-yellow-600',
      E: 'bg-purple-600',
      F: 'bg-pink-600'
    };
    return colors[group as keyof typeof colors] || 'bg-gray-600';
  };

  // Calculate frequency for each number
  const frequency = Array.from({ length: 37 }, (_, i) => {
    let animal = '';
    if (i === 0) {
      animal = 'Delfín'; // 0 = Delfín
    } else if (i === 36) {
      animal = 'Ballena'; // 36 representa 00 = Ballena
    } else {
      animal = animalNames[i] || `Animal ${i}`;
    }
    
    return {
      number: i,
      animal: animal,
      group: getGroupForNumber(i),
      count: processedResults.filter(r => r === i).length,
      daysSince: processedDaysData[i] || 999
    };
  });

  // Sort by days since last appearance (ascending)
  const sortedByDays = [...frequency].sort((a, b) => a.daysSince - b.daysSince);
  
  // Get hot numbers (appeared recently) - considerando que los sorteos son cada hora
  const recentHotNumbers = sortedByDays.filter(item => item.daysSince <= 3); // Últimas 3 horas
  
  // Get cold numbers (haven't appeared in a while) - considerando que los sorteos son cada hora
  const recentColdNumbers = sortedByDays.filter(item => item.daysSince > 12); // Más de 12 horas

  const getStatusColor = (days: number) => {
    if (days <= 3) return 'text-red-400';
    if (days <= 7) return 'text-yellow-400';
    if (days <= 14) return 'text-green-400';
    return 'text-blue-400';
  };

  // Análisis de comportamiento de últimos 12 sorteos (como en la imagen)
  const analyzeLast12Draws = () => {
    const last12Results = processedResults.slice(-12);
    const patternAnalysis = {
      '0_days': 0,    // Aparecieron hoy
      '1_day': 0,     // Aparecieron hace 1 día
      '2_days': 0,    // Aparecieron hace 2 días
      '3_days': 0,    // Aparecieron hace 3 días
      '4_days': 0,    // Aparecieron hace 4 días
      '5_plus_days': 0 // Aparecieron hace 5+ días
    };

    // Analizar cada número en los últimos 12 sorteos
    for (let i = 0; i < last12Results.length; i++) {
      const number = last12Results[i];
      const daysSince = last12Results.length - i - 1;
      
      if (daysSince === 0) patternAnalysis['0_days']++;
      else if (daysSince === 1) patternAnalysis['1_day']++;
      else if (daysSince === 2) patternAnalysis['2_days']++;
      else if (daysSince === 3) patternAnalysis['3_days']++;
      else if (daysSince === 4) patternAnalysis['4_days']++;
      else patternAnalysis['5_plus_days']++;
    }

    // Calcular porcentajes - evitar división por cero y valores infinitos
    const total = Math.max(last12Results.length, 1);
    const safeDivide = (numerator: number, denominator: number) => {
      if (denominator === 0 || !isFinite(numerator) || !isFinite(denominator)) {
        return '0.00';
      }
      const result = (numerator / denominator) * 100;
      return isFinite(result) ? result.toFixed(2) : '0.00';
    };
    
    const percentages = {
      '0_days': safeDivide(patternAnalysis['0_days'], total),
      '1_day': safeDivide(patternAnalysis['1_day'], total),
      '2_days': safeDivide(patternAnalysis['2_days'], total),
      '3_days': safeDivide(patternAnalysis['3_days'], total),
      '4_days': safeDivide(patternAnalysis['4_days'], total),
      '5_plus_days': safeDivide(patternAnalysis['5_plus_days'], total)
    };

    return { patternAnalysis, percentages, total };
  };

  // Calcular promedio de días de comportamiento
  const calculateAverageBehavior = () => {
    const last12Results = processedResults.slice(-12);
    let totalDays = 0;
    let count = 0;

    for (let i = 0; i < last12Results.length; i++) {
      const daysSince = last12Results.length - i - 1;
      // Validar que no sea infinito o negativo
      if (isFinite(daysSince) && daysSince >= 0) {
        totalDays += daysSince;
        count++;
      }
    }

    // Evitar división por cero y valores infinitos
    if (count === 0 || !isFinite(totalDays)) {
      return '0.0';
    }
    
    const average = totalDays / count;
    // Validar que el promedio no sea infinito
    return isFinite(average) ? average.toFixed(1) : '0.0';
  };

  // Sistema de predicción basado en el análisis de la imagen
  const calculatePredictionScores = () => {
    const { patternAnalysis, percentages } = analyzeLast12Draws();
    const averageBehavior = calculateAverageBehavior();
    
    return frequency.map(item => {
      let score = 0;
      let predictionReason = '';
      
      // REGLA 1: Números que aparecieron hace 1-2 días tienen mayor probabilidad
      if (item.daysSince >= 1 && item.daysSince <= 2) {
        score += 50; // Alta probabilidad según el análisis
        predictionReason = `Alta probabilidad (rango 1-2 días: ${parseFloat(percentages['1_day']) + parseFloat(percentages['2_days'])}%)`;
      }
      
      // REGLA 2: Números que aparecieron hace 3-4 días tienen probabilidad media
      else if (item.daysSince >= 3 && item.daysSince <= 4) {
        score += 25;
        predictionReason = `Probabilidad media (rango 3-4 días: ${parseFloat(percentages['3_days']) + parseFloat(percentages['4_days'])}%)`;
      }
      
      // REGLA 3: Números que aparecieron hoy (0 días) NO se recomiendan
      else if (item.daysSince === 0) {
        score = -100; // Penalty máximo para excluir del mismo día
        predictionReason = `NO RECOMENDADO (apareció hoy: ${percentages['0_days']}%)`;
      }
      
      // REGLA 4: Números muy fríos (5+ días) tienen probabilidad baja
      else if (item.daysSince >= 5) {
        score += 10;
        predictionReason = `Probabilidad baja (muy frío: ${percentages['5_plus_days']}%)`;
      }
      
      // REGLA 5: Bonus por frecuencia moderada
      if (item.count > 0 && item.count <= 3) {
        score += 5;
        predictionReason += ' + Bonus frecuencia moderada';
      }
      
      // REGLA 6: Penalty por exceso de frecuencia
      if (item.count > 5) {
        score -= 10;
        predictionReason += ' - Penalty alta frecuencia';
      }
      
      return {
        ...item,
        predictionScore: Math.max(0, score),
        predictionReason,
        averageBehavior
      };
    });
  };

  const predictions = calculatePredictionScores()
    .filter(item => item.daysSince > 0) // Excluir números que salieron hoy
    .sort((a, b) => b.predictionScore - a.predictionScore)
    .slice(0, 10); // Top 10 predictions

  // Análisis de Patrones Fijos
  const analyzePatternRecommendations = () => {
    if (!apiNumbers || apiNumbers.length === 0) {
      return {
        recommendedNumbers: [],
        patternMatches: [],
        confidence: 0
      };
    }

    const patternAnalysis = getPatternBasedRecommendations(apiNumbers);
    return patternAnalysis;
  };

  const patternAnalysis = analyzePatternRecommendations();

  // Análisis con Gemini AI
  const analyzeWithGemini = async () => {
    if (!apiNumbers || apiNumbers.length === 0) {
      return;
    }

    setGeminiLoading(true);
    setGeminiError(null);

    try {
      // Preparar datos históricos para Gemini
      const historicalData = apiNumbers.map(entry => ({
        number: entry.number,
        date: entry.date,
        time: entry.time,
        animal: entry.animal
      }));

      // Patrones globales del usuario (lista completa que me pasaste)
      const userPatterns = [
        "15-24-33-29-26",
        "00-27-09-03-05-06",
        "00-22-33-11-14",
        "0-28-11-14-00",
        "0/13/28/34/",
        "0-23-17-02-03-15-",
        "0-21-02-19-24-25-10-09-00",
        "0-32_01-26-29-24:12-03-21-33-15-17-34/20",
        "01/04/06/31/",
        "01/26/20/29/32/12/24/33/34/0/21/03/",
        "01/07/05/04/",
        "01-20-33-17",
        "02/17/35/23/33",
        "02/19/24/21/00/0",
        "02/15/30/36/31/09/08",
        "02/21/24/19/00/0",
        "03-21-18-",
        "03/15/23/12/24/32/01/29/21/26/34/0/26/33/20",
        "03/15/23/0",
        "04/01/06/31/",
        "04/32/11/33/34",
        "04/12/17/27/",
        "04-20-12-26-08-33-17",
        "04/10/21",
        "04/07/01/05/06",
        "05/07/04/",
        "05/27/03/09/00/06",
        "05/18/09/",
        "06/10/14/22",
        "06/04/01/31/",
        "06/18/33/10",
        "06/34/21/13",
        "06/35/23/19/08/33/19",
        "07/04/05/",
        "07/15/34/32/29/01/24/26/17/33/0/21/20",
        "08/19/29/31/12",
        "08/15/12/26/20",
        "08/29/12/",
        "08/19/33/35/.23/06",
        "09/05/12/18/",
        "09/25/24/21/10/0/00",
        "09-22-20-33",
        "09/25/22/30/03",
        "09/22/30/",
        "10/24/25/21/0/00/09/",
        "10/06/22/14/",
        "11/22/33/00/14",
        "11/32/04/.34",
        "11/14/28/0/35.",
        "12/08/29/19/31",
        "12/03/24/26/32/29/0/01/21/20",
        "12/08/15/26",
        "12/04/27/17",
        "12/15/17/33",
        "12/26/20/15/08",
        "13/34/21/06/",
        "13/17/36/",
        "13/28/22/16/12",
        "14/06/22/10/02",
        "14/11/28/0/",
        "15/03/23/0/34/32/24/29/15/17/33/26/21/20",
        "15/07/34/29/32/26/24/0/21/20",
        "15/08/26/12/24/20",
        "15/33/17/.",
        "15/33/17/24/26/29/",
        "32/34/0/21/20",
        "15/03/23/0.",
        "15/31/36/09/30/07/08",
        "16/18/28/12/.22",
        "16/18/33/04/",
        "17/28/36/13/33",
        "17/04/27/12",
        "17/35/02/23.",
        "17/23/0/.02",
        "18/16/22/06/10/.0/29/21",
        "18/16/12/09/05",
        "18/16/06/10/33/02",
        "19/08/33/23/35/06/",
        "19/30/08/31",
        "20/01/04/06/26/33/15",
        "20/22/25/29/11/23/07",
        "20/26/15/08/",
        "20/09/01/26/33",
        "21/34/06/13/0",
        "21/0/32/29/26/24/33/17/15/34/20/12",
        "21/0/10/24/25/19/02/36",
        "22/30/09/16/25",
        "22/10/14/06/",
        "22/11/00/33/14",
        "23/15/17/0/03/02",
        "23/06/35/19/33/08",
        "23/34/32/",
        "24/10/25/21/09/0/00",
        "24/12//03/0/21/29/32/01/26/33/20",
        "25/10/09/24/21/0/",
        "25/01/27/36/",
        "26/0/32/24/29/34/01/17/15/33/20/21/",
        "26/01/20/28",
        "27/04/12/17",
        "27/00/09/05/03/06",
        "28/13/12/16",
        "28/17/13/36/",
        "28/11/14/26/0/35",
        "29/0/32//34/15/",
        "17/33/24/01/21/20/12/26",
        "29/08/12/31/",
        "30/22/09/25.",
        "30/31/36/08/07/09/15/",
        "30/19/08/",
        "31/36/30/07/08/15/26",
        "31/01/06/04",
        "32/0/26/29/34/01/24/12/17/15/33/21/20/",
        "32/11/04/34/31",
        "33/15/17.",
        "33/35/19/08/06/23/",
        "33/15/17/24/29/26/29/21/0/32",
        "33/26/17/24/29/26/32/34/0/12/20/21/",
        "34/06/21/13",
        "34/07/29/15/32//17/24/01/12/26/33/20/21/0",
        "34/32/23/",
        "35/19/08/33/23/06/",
        "35/17/02/33/",
        "36/31/30/.",
        "36/09/30/22/25/01/",
        "36/02/21/25/24/01/",
        "36/17/13/28",
        "36/06/13/17/15/"
      ];

      // Algoritmo específico del usuario
      const algorithm = `
        ALGORITMO DE ANÁLISIS DE PATRONES:
        1. Identificar secuencias que coincidan con patrones conocidos
        2. Excluir números que salieron en los últimos 3 sorteos
        3. Priorizar números que continúan secuencias identificadas
        4. Considerar frecuencia histórica y tendencias recientes
        5. Enfocarse en predicción del siguiente número, no repetición
        6. Analizar patrones de 2, 3 y 4+ números
        7. Dar mayor peso a patrones con mayor confianza
      `;

      const analysis = await getGeminiRecommendations(historicalData, userPatterns, algorithm, aiParameters);
      setGeminiAnalysis(analysis);
    } catch (error) {
      console.error('Error en análisis de Gemini:', error);
      setGeminiError('Error al obtener recomendaciones de IA');
    } finally {
      setGeminiLoading(false);
    }
  };

  // Ejecutar análisis de Gemini cuando cambien los datos
  useEffect(() => {
    if (apiNumbers && apiNumbers.length > 0) {
      analyzeWithGemini();
    }
  }, [apiNumbers]);

  // Sistema de Evaluación de Explosivos
  const evaluateExplosiveNumbers = () => {
    const explosiveNumbers = frequency
      .filter(item => item.count > 0) // Solo números que han aparecido
      .map(item => {
        let status = '';
        let emoji = '';
        let category = '';
        
        if (item.daysSince === 0) {
          status = 'NO RECOMENDADO';
          emoji = '🚫';
          category = 'excluded';
        } else if (item.daysSince >= 1 && item.daysSince <= 2) {
          status = 'CALIENTE';
          emoji = '🔥';
          category = 'hot';
        } else if (item.daysSince >= 3 && item.daysSince < 5) {
          status = 'FRÍO';
          emoji = '❄️';
          category = 'cold';
        } else if (item.daysSince >= 5) {
          status = 'JAULA';
          emoji = '🏠';
          category = 'jaula';
        }
        
        return {
          ...item,
          status,
          emoji,
          category,
          explosiveScore: item.daysSince <= 2 ? 100 : item.daysSince >= 5 ? 80 : 60
        };
      })
      .sort((a, b) => b.explosiveScore - a.explosiveScore);

    return explosiveNumbers;
  };

  const explosiveNumbers = evaluateExplosiveNumbers();
  const hotNumbers = explosiveNumbers.filter(n => n.category === 'hot');
  const coldNumbers = explosiveNumbers.filter(n => n.category === 'cold');
  const jaulaNumbers = explosiveNumbers.filter(n => n.category === 'jaula');

  // Análisis de Zonas de Enfoque de la Ruleta
  const analyzeFocusZones = () => {
    const last12Results = processedResults.slice(-12);
    const groupActivity = {
      A: 0, B: 0, C: 0, D: 0, E: 0, F: 0
    };

    // Contar actividad por grupo en los últimos 12 sorteos
    last12Results.forEach(number => {
      const group = getGroupForNumber(number);
      if (group in groupActivity) {
        groupActivity[group as keyof typeof groupActivity]++;
      }
    });

    // Calcular porcentajes con validación de división por cero
    const total = Math.max(last12Results.length, 1);
    const safePercentage = (value: number, total: number) => {
      if (total === 0 || !isFinite(value) || !isFinite(total)) {
        return '0.0';
      }
      const result = (value / total) * 100;
      return isFinite(result) ? result.toFixed(1) : '0.0';
    };
    
    const percentages = Object.keys(groupActivity).map(group => ({
      group,
      count: groupActivity[group as keyof typeof groupActivity],
      percentage: safePercentage(groupActivity[group as keyof typeof groupActivity], total)
    }));

    // Identificar grupos más activos
    const activeGroups = percentages
      .filter(p => p.count > 0)
      .sort((a, b) => b.count - a.count);

    return {
      groupActivity,
      percentages,
      activeGroups,
      total
    };
  };

  const focusZonesData = analyzeFocusZones();

  // Análisis de GRUPOS Y PAÑOS
  const analyzeGroupsAndCloths = () => {
    const last12Results = processedResults.slice(-12);
    
    // Análisis de Grupos con porcentajes
    const groupPercentages = focusZonesData.percentages.map(group => ({
      ...group,
      percentage: parseFloat(group.percentage)
    })).sort((a, b) => b.percentage - a.percentage);

    // Análisis de Paño de Ruleta
    const rouletteCloth = {
      // Docenas (1-12, 13-24, 25-36)
      dozens: {
        first: 0,   // 1-12
        second: 0,  // 13-24
        third: 0    // 25-36
      },
      // Columnas (1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34)
      columns: {
        first: 0,   // 1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34
        second: 0,  // 2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35
        third: 0   // 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36
      },
      // Paridad
      parity: {
        even: 0,
        odd: 0
      },
      // Colores (rojo/negro)
      colors: {
        red: 0,
        black: 0
      }
    };

    // Analizar últimos 12 resultados
    last12Results.forEach(number => {
      // Análisis de docenas
      if (number >= 1 && number <= 12) rouletteCloth.dozens.first++;
      else if (number >= 13 && number <= 24) rouletteCloth.dozens.second++;
      else if (number >= 25 && number <= 36) rouletteCloth.dozens.third++;

      // Análisis de columnas
      const column = ((number - 1) % 3) + 1;
      if (column === 1) rouletteCloth.columns.first++;
      else if (column === 2) rouletteCloth.columns.second++;
      else if (column === 3) rouletteCloth.columns.third++;

      // Análisis de paridad
      if (number % 2 === 0) rouletteCloth.parity.even++;
      else rouletteCloth.parity.odd++;

      // Análisis de colores (simplificado)
      const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
      if (redNumbers.includes(number)) rouletteCloth.colors.red++;
      else if (number !== 0) rouletteCloth.colors.black++;
    });

    // Calcular porcentajes con validación de división por cero
    const total = Math.max(last12Results.length, 1);
    const safePercentage = (value: number, total: number) => {
      if (total === 0 || !isFinite(value) || !isFinite(total)) {
        return '0';
      }
      const result = (value / total) * 100;
      return isFinite(result) ? result.toFixed(0) : '0';
    };
    
    const percentages = {
      dozens: {
        first: safePercentage(rouletteCloth.dozens.first, total),
        second: safePercentage(rouletteCloth.dozens.second, total),
        third: safePercentage(rouletteCloth.dozens.third, total)
      },
      columns: {
        first: safePercentage(rouletteCloth.columns.first, total),
        second: safePercentage(rouletteCloth.columns.second, total),
        third: safePercentage(rouletteCloth.columns.third, total)
      },
      parity: {
        even: safePercentage(rouletteCloth.parity.even, total),
        odd: safePercentage(rouletteCloth.parity.odd, total)
      },
      colors: {
        red: safePercentage(rouletteCloth.colors.red, total),
        black: safePercentage(rouletteCloth.colors.black, total)
      }
    };

    return {
      groupPercentages,
      rouletteCloth,
      percentages,
      total
    };
  };

  const groupsAndClothsData = analyzeGroupsAndCloths();

  // Sistema de TOP GLOBALES
  const analyzeTopGlobales = () => {
    const last12Results = processedResults.slice(-12);
    
    // Obtener día actual real
    const today = new Date();
    const diasNombres = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const currentDay = diasNombres[today.getDay()];
    
    // Análisis de TOP DIA
    const topDia = frequency
      .filter(item => item.count > 0) // Solo números que han aparecido
      .map(item => {
        // Calcular cuota basada en frecuencia y días desde última aparición
        const safeCuota = (count: number, total: number) => {
          if (total === 0 || !isFinite(count) || !isFinite(total)) {
            return '0.00';
          }
          const result = (count / total) * 100;
          return isFinite(result) ? result.toFixed(2) : '0.00';
        };
        const cuota = safeCuota(item.count, Math.max(results.length, 1));
        
        // Determinar último día relacionado
        let ultimoDiaRelacionado = '';
        if (item.daysSince <= 2) {
          ultimoDiaRelacionado = `Hace 1-2 ${currentDay}`;
        } else if (item.daysSince <= 7) {
          ultimoDiaRelacionado = `Hace 3-7 ${currentDay}`;
        } else {
          ultimoDiaRelacionado = `Hace 8+ ${currentDay}`;
        }
        
        return {
          ...item,
          cuota: parseFloat(cuota),
          ultimoDiaRelacionado,
          topScore: item.count * (item.daysSince <= 3 ? 2 : 1) // Bonus para números recientes
        };
      })
      .sort((a, b) => b.topScore - a.topScore)
      .slice(0, 10); // Top 10 números

    // Números más relevantes (últimos 1-3 días + mayor porcentaje, excluyendo el mismo día)
    const numerosRelevantes = topDia.filter(item => 
      (item.daysSince >= 1 && item.daysSince <= 3) || (item.cuota > 2.0 && item.daysSince > 0)
    );

    return {
      topDia,
      numerosRelevantes,
      currentDay,
      totalResults: results.length
    };
  };

  const topGlobalesData = analyzeTopGlobales();

  // Sistema de CALENDARIO DE INTENSIDAD - MAPEO DIRECTO DE LA API
  const analyzeIntensityCalendar = () => {
    // Obtener datos de la API desde el hook useNumbers
    const apiData = apiNumbers || [];
    const hasApiData = apiData.length > 0;
    
    // Debug
    console.log('Calendario Debug - Mapeo Directo:', {
      hasApiData,
      apiDataLength: apiData.length,
      selectedRoulette,
      numbersLoading,
      numbersError,
      sampleApiData: apiData.slice(0, 5).map(entry => ({
        date: entry.date,
        time: entry.time,
        number: entry.number,
        roulette: entry.roulette,
        formattedDate: entry.date ? new Date(entry.date).toLocaleDateString('es-ES') : 'N/A'
      }))
    });
    
    // Si no hay datos de la API, mostrar mensaje
    if (!hasApiData) {
      return {
        calendarData: [],
        horarios: [],
        diasSemana: [],
        totalDays: 0,
        hasData: false
      };
    }
    
    // Agrupar datos por fecha
    const dataByDate = apiData.reduce((acc, entry) => {
      if (!entry.date) return acc;
      
      // Convertir fecha ISO a DD/MM/AAAA - CORREGIR DESFASE DE UN DÍA
      const date = new Date(entry.date);
      // Agregar un día para corregir el desfase
      date.setDate(date.getDate() + 1);
      const formattedDate = date.toLocaleDateString('es-ES');
      
      if (!acc[formattedDate]) {
        acc[formattedDate] = [];
      }
      acc[formattedDate].push(entry);
      return acc;
    }, {} as Record<string, typeof apiData>);
    
    // Obtener fechas únicas ordenadas
    const uniqueDates = Object.keys(dataByDate).sort((a, b) => {
      const dateA = new Date(a.split('/').reverse().join('-'));
      const dateB = new Date(b.split('/').reverse().join('-'));
      return dateB.getTime() - dateA.getTime(); // Más recientes primero
    });
    
    // Generar calendario con datos reales
    const calendarData = uniqueDates.slice(0, 7).map((fecha, fechaIndex) => {
      const dayData = dataByDate[fecha];
      const dayName = new Date(fecha.split('/').reverse().join('-')).toLocaleDateString('es-ES', { weekday: 'short' });
      
      // Agrupar por hora
      const dataByHour = dayData.reduce((acc, entry) => {
        if (!entry.time) return acc;
        
        const hour = entry.time.split(':')[0];
        if (!acc[hour]) {
          acc[hour] = [];
        }
        acc[hour].push(entry);
        return acc;
      }, {} as Record<string, typeof dayData>);
      
      // Generar horarios (08:00 a 19:00)
      const horarios = [];
      for (let h = 8; h <= 19; h++) {
        const hour = h.toString().padStart(2, '0');
        const timeLabel = h < 12 ? `${h}:00 am` : h === 12 ? '12:00 pm' : `${h - 12}:00 pm`;
        
        const hourData = dataByHour[hour] || [];
        const mostFrequentNumber = hourData.length > 0 ? 
          hourData.reduce((acc, entry) => {
            acc[entry.number] = (acc[entry.number] || 0) + 1;
            return acc;
          }, {} as Record<number, number>) : {};
        
        const topNumber = Object.entries(mostFrequentNumber)
          .sort(([,a], [,b]) => b - a)[0];
        
        const number = topNumber ? parseInt(topNumber[0]) : 0;
        const frequency = topNumber ? topNumber[1] : 0;
        
        // Calcular intensidad basada en frecuencia de repetición en 6 días
        let intensity = 0;
        if (hourData.length > 0) {
          // Obtener datos de los últimos 6 días para calcular frecuencia de repetición
          const sixDaysAgo = new Date();
          sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);
          
          // Filtrar datos de los últimos 6 días
          const recentData = apiData.filter(entry => {
            if (!entry.date) return false;
            const entryDate = new Date(entry.date);
            return entryDate >= sixDaysAgo;
          });
          
          // Contar cuántas veces aparece el número en los últimos 6 días
          const numberFrequencyIn6Days = recentData.filter(entry => entry.number === number).length;
          
          // Calcular intensidad basada en la frecuencia de repetición en 6 días
          if (numberFrequencyIn6Days > 0) {
            // Calcular intensidad basada en la frecuencia de repetición
            // Más repeticiones = mayor intensidad
            if (numberFrequencyIn6Days >= 10) {
              // Muy alta frecuencia: 80-100%
              intensity = 80 + Math.min((numberFrequencyIn6Days - 10) * 2, 20);
            } else if (numberFrequencyIn6Days >= 6) {
              // Alta frecuencia: 60-80%
              intensity = 60 + ((numberFrequencyIn6Days - 6) / 4) * 20;
            } else if (numberFrequencyIn6Days >= 3) {
              // Frecuencia media: 30-60%
              intensity = 30 + ((numberFrequencyIn6Days - 3) / 3) * 30;
            } else if (numberFrequencyIn6Days >= 1) {
              // Frecuencia baja: 10-30%
              intensity = 10 + ((numberFrequencyIn6Days - 1) / 2) * 20;
            } else {
              // Sin repeticiones recientes: 0-10%
              intensity = 5;
            }
          } else {
            // Si no hay datos en 6 días, usar frecuencia histórica general
            const totalApiData = apiData.length;
            const globalFrequency = apiData.filter(entry => entry.number === number).length;
            const historicalFrequency = totalApiData > 0 ? globalFrequency / totalApiData : 0;
            
            if (historicalFrequency > 0) {
              // Usar frecuencia histórica como base
              intensity = Math.min(historicalFrequency * 200, 50); // Máximo 50% para datos históricos
            } else {
              intensity = 5; // Muy baja intensidad para números sin historial
            }
          }
          
          // Aplicar factor de confiabilidad basado en cantidad de datos recientes
          const confidenceFactor = Math.min(numberFrequencyIn6Days / 5, 1);
          intensity = intensity * Math.max(confidenceFactor, 0.1); // Mínimo 10% de confiabilidad
          
          // Asegurar que no exceda 100%
          intensity = Math.min(intensity, 100);
        }
        
        horarios.push({
          hora: timeLabel,
          number: hourData.length > 0 ? number : -1, // -1 indica sin datos
          intensity: Math.round(intensity),
          intensityLevel: intensity > 60 ? 'high' : intensity > 30 ? 'medium' : 'low',
          count: hourData.length,
          hasData: hourData.length > 0
        });
      }
      
      return {
        dia: dayName,
        fecha: fecha,
        fechaCompleta: fecha,
        horarios
      };
    });
    
    return {
      calendarData,
      horarios: ['08:00 am', '09:00 am', '10:00 am', '11:00 am', '12:00 pm', '01:00 pm', '02:00 pm', '03:00 pm', '04:00 pm', '05:00 pm', '06:00 pm', '07:00 pm'],
      diasSemana: calendarData.map(dia => ({
        dia: dia.dia,
        fecha: dia.fecha,
        fechaCompleta: dia.fechaCompleta
      })),
      totalDays: calendarData.length,
      hasData: true
    };
  };

  const intensityCalendarData = analyzeIntensityCalendar();

  // Pattern stats fetched from backend (/api/patterns/stats)
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        await Promise.all([
          fetch('/api/patterns/stats?n=2').then(r => r.ok ? r.json() : null),
          fetch('/api/patterns/stats?n=3').then(r => r.ok ? r.json() : null),
        ]);
        if (cancelled) return;
      } catch {}
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const patternData = analyzeLast12Draws();
  const averageBehavior = calculateAverageBehavior();

  // Mostrar indicadores de carga y error
  if (numbersLoading || statsLoading) {
    return (
      <div className="space-y-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-4"></div>
              <p className="text-gray-300">Cargando datos de la API...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (numbersError || statsError) {
    return (
      <div className="space-y-6">
        <div className="bg-red-900 border border-red-600 rounded-lg p-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-red-400 mb-4">Error al cargar datos</h2>
            <p className="text-red-200 mb-4">
              {numbersError || statsError}
            </p>
            <p className="text-gray-300 text-sm">
              Verifica que la API esté funcionando y que tengas datos en la base de datos.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (processedResults.length === 0) {
    return (
      <div className="space-y-6">
        <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-yellow-400 mb-4">No hay datos disponibles</h2>
            <p className="text-yellow-200 mb-4">
              No se encontraron números para la ruleta "{selectedRoulette}".
            </p>
            <p className="text-gray-300 text-sm">
              Inserta algunos datos usando la API o verifica que la ruleta seleccionada tenga información.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Reporte de Comportamiento Actual - Últimos 12 Resultados */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <TrendingUp size={24} />
          3ER PASO: REPORTE COMPORTAMIENTO ACTUAL - ÚLTIMOS RESULTADOS
        </h2>
        
        <div className="mb-4">
          <p className="text-gray-300 mb-4">
            En la siguiente tabla encontrarás los números que han salido recientemente en dicha lotería durante los últimos 12 sorteos. 
            Lo más relevante es Identificar el patrón de repetición "Últ. Aparición Días" que está siguiendo la ruleta.
          </p>
          
          {/* Últimos 12 resultados */}
          <div className="bg-gray-700 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-semibold text-white mb-3">Últimos 12 Sorteos:</h3>
            <div className="grid grid-cols-12 gap-2">
              {processedResults.slice(-12).map((number, index) => (
                <div key={index} className="bg-gray-600 rounded p-2 text-center text-sm">
                  <div className="font-bold text-yellow-400">{number}</div>
                  <div className="text-xs text-gray-300">{index} días</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Análisis de Patrón */}
        <div className="bg-gray-700 rounded-lg p-4 mb-4">
          <h3 className="text-lg font-semibold text-white mb-3">
            Observamos que la lotería sigue un patrón de "Ult. Aparición Días":
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-gray-600 rounded p-3">
              <div className="text-sm text-gray-300">Un (1) número apareció 0 días atrás</div>
              <div className="text-lg font-bold text-red-400">{patternData.patternAnalysis['0_days']} = {patternData.percentages['0_days']}%</div>
            </div>
            
            <div className="bg-gray-600 rounded p-3">
              <div className="text-sm text-gray-300">Dos (2) números aparecieron 1 día atrás</div>
              <div className="text-lg font-bold text-yellow-400">{patternData.patternAnalysis['1_day']} = {patternData.percentages['1_day']}%</div>
            </div>
            
            <div className="bg-gray-600 rounded p-3 border-2 border-red-500">
              <div className="text-sm text-gray-300">Cuatro (4) números aparecieron 2 días atrás</div>
              <div className="text-lg font-bold text-red-400">{patternData.patternAnalysis['2_days']} = {patternData.percentages['2_days']}%</div>
            </div>
            
            <div className="bg-gray-600 rounded p-3">
              <div className="text-sm text-gray-300">Dos (2) números aparecieron 4 días atrás</div>
              <div className="text-lg font-bold text-yellow-400">{patternData.patternAnalysis['4_days']} = {patternData.percentages['4_days']}%</div>
            </div>
            
            <div className="bg-gray-600 rounded p-3">
              <div className="text-sm text-gray-300">Tres (3) números aparecieron 5+ días atrás</div>
              <div className="text-lg font-bold text-blue-400">{patternData.patternAnalysis['5_plus_days']} = {patternData.percentages['5_plus_days']}%</div>
            </div>
          </div>
        </div>

        {/* Conclusión */}
        <div className="bg-green-900 border border-green-600 rounded-lg p-4 mb-4">
          <h3 className="text-lg font-semibold text-green-400 mb-2">Conclusión del Análisis:</h3>
          <p className="text-green-200 mb-2">
            En consecuencia, podemos concluir que la ruleta ha mantenido un comportamiento promedio de 
            <span className="font-bold text-green-400 underline"> {averageBehavior} días</span> en su patrón de aparición en los últimos 12 sorteos.
          </p>
          <p className="text-green-200">
            Basándonos en lo anterior, los números que salieron durante ese período de tiempo deberían ser los más relevantes para nuestra proyección futura, 
            ya que hay un <span className="font-bold text-yellow-400">
              {(parseFloat(patternData.percentages['1_day']) + parseFloat(patternData.percentages['2_days'])).toFixed(1)}%
            </span> de probabilidad de que los números de los próximos sorteos se encuentren en un rango de 1 a 2 días desde su última aparición.
          </p>
        </div>
      </div>

      {/* Evaluación de Explosivos */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          EVALUACIÓN DE EXPLOSIVOS
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Después de considerar un rango de días de interés para observar y seleccionar números, 
            ahora nos enfocaremos en revisar los <strong>números explosivos</strong>.
          </p>
          
          <div className="bg-gray-700 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-semibold text-white mb-3">#ElDatoExplosivo</h3>
            <div className="flex flex-wrap gap-2">
              {explosiveNumbers.slice(0, 5).map((number, index) => (
                <div key={index} className="bg-gray-600 rounded-lg p-3 text-center min-w-[60px]">
                  <div className="text-xl font-bold text-white">{number.number}</div>
                  <div className="text-xs text-gray-300">{number.animal}</div>
                  <div className="text-sm font-bold text-yellow-400">{number.status}</div>
                  <div className="text-lg">{number.emoji}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Números Calientes 🔥 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-red-400 mb-3 flex items-center gap-2">
            🔥 NÚMEROS CALIENTES (1-2 días)
          </h3>
          <p className="text-gray-300 text-sm mb-3">
            Estos últimos son nuestros días de interés según el análisis previo
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {hotNumbers.map((number, index) => (
              <div key={index} className="bg-red-900 border border-red-500 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-white">{number.number}</div>
                <div className="text-xs text-gray-300">{number.animal}</div>
                <div className="text-sm font-bold text-red-400">Hace {number.daysSince} días</div>
                <div className="text-lg">🔥</div>
              </div>
            ))}
          </div>
        </div>

        {/* Números Fríos ❄️ */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center gap-2">
            ❄️ NÚMEROS FRÍOS (3-4 días)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {coldNumbers.map((number, index) => (
              <div key={index} className="bg-blue-900 border border-blue-500 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-white">{number.number}</div>
                <div className="text-xs text-gray-300">{number.animal}</div>
                <div className="text-sm font-bold text-blue-400">Hace {number.daysSince} días</div>
                <div className="text-lg">❄️</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Jaulas 🏠 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
            🏠 TOP JAULAS (5+ días)
          </h3>
          <p className="text-gray-300 text-sm mb-3">
            Números fríos con 3 días o más de retención, específicamente aquellos con 5 días o más, 
            popularmente conocidos como "jaulas"
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {jaulaNumbers.map((number, index) => (
              <div key={index} className="bg-purple-900 border border-purple-500 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-white">{number.number}</div>
                <div className="text-xs text-gray-300">{number.animal}</div>
                <div className="text-sm font-bold text-purple-400">Hace {number.daysSince} días</div>
                <div className="text-lg">🏠</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Análisis de Ruleta - Zonas de Enfoque */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          RULETA - ZONAS DE ENFOQUE
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Esta sección es de suma importancia para nuestro análisis, ya que en ella encontraremos: 
            la ruleta y, en color púrpura, los últimos 12 sorteos y/o movimientos en el cilindro. 
            Esto nos proporcionará una muestra gráfica de la zona de enfoque o de mayor actividad en la ruleta.
          </p>
          
          {/* Últimos 12 números en la ruleta */}
          <div className="bg-gray-700 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-white mb-3">Últimos 12 Sorteos en la Ruleta:</h3>
            <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
              {processedResults.slice(-12).map((number, index) => (
                <div key={index} className="bg-purple-600 rounded-lg p-2 text-center">
                  <div className="text-sm font-bold text-white">{number}</div>
                  <div className="text-xs text-purple-200">{getGroupForNumber(number)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Análisis por Grupos */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">Análisis por Grupos (A, B, C, D, E, F):</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {focusZonesData.percentages.map((groupData, index) => (
              <div key={index} className={`rounded-lg p-4 text-center ${
                groupData.count > 0 ? 'bg-green-900 border border-green-500' : 'bg-gray-700 border border-gray-600'
              }`}>
                <div className="text-2xl font-bold text-white mb-2">Grupo {groupData.group}</div>
                <div className="text-lg font-bold text-yellow-400">{groupData.count} apariciones</div>
                <div className="text-sm text-gray-300">{groupData.percentage}%</div>
                <div className={`text-xs px-2 py-1 rounded mt-2 ${
                  groupData.count > 0 ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'
                }`}>
                  {groupData.count > 0 ? 'ACTIVO' : 'INACTIVO'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Conclusión del Análisis */}
        <div className="bg-blue-900 border border-blue-600 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-blue-400 mb-2">Conclusión del Análisis:</h3>
          <p className="text-blue-200 mb-2">
            Evaluando el gráfico anterior de la lotería en los últimos 12 sorteos ha mantenido un comportamiento 
            mayormente en las zonas de los grupos{' '}
            <span className="font-bold text-red-400">
              {focusZonesData.activeGroups.slice(0, 4).map(g => g.group).join(', ')}
            </span>.
          </p>
          <p className="text-blue-200">
            A continuación, detallaremos los paños donde se visualizarán los porcentajes de salidas exactos 
            de cada zona y mayor incidencias en sectores.
          </p>
        </div>

        {/* Gráfico Radar de Zonas de Enfoque */}
        <div className="bg-gray-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Gráfico de Zonas de Enfoque:</h3>
          <div className="flex justify-center">
            <div className="relative w-64 h-64">
              {/* Simulación de gráfico radar */}
              <div className="absolute inset-0 border-2 border-purple-400 rounded-full flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">ZONAS</div>
                  <div className="text-sm text-gray-300">DE ENFOQUE</div>
                </div>
              </div>
              
              {/* Puntos de los grupos */}
              {['A', 'B', 'C', 'D', 'E', 'F'].map((group, index) => {
                const groupData = focusZonesData.percentages.find(p => p.group === group);
                const angle = (index * 60) * (Math.PI / 180);
                const radius = 80;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                const intensity = groupData ? parseInt(groupData.percentage) : 0;
                
                return (
                  <div
                    key={group}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`
                    }}
                  >
                    <div className={`w-4 h-4 rounded-full ${
                      intensity > 0 ? 'bg-purple-500' : 'bg-gray-500'
                    } flex items-center justify-center text-xs font-bold text-white`}>
                      {group}
                    </div>
                    <div className="text-xs text-center mt-1 text-gray-300">
                      {intensity}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <div className="inline-flex items-center gap-2 bg-purple-600 text-white px-3 py-1 rounded">
              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
              Zonas de enfoque
            </div>
          </div>
        </div>
      </div>

      {/* GRUPOS Y PAÑOS */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          GRUPOS Y PAÑOS
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Utilizaremos estas dos herramientas para evaluar patrones y filtrar la información que obtendremos 
            según la mayor ocurrencia que hace el último lanzamiento de la ruleta, para este ejemplo{' '}
            <span className="font-bold text-red-400">{processedResults[processedResults.length - 1] || 'N/A'}</span>.
          </p>
        </div>

        {/* Análisis de Grupos */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Los grupos con mayor porcentaje de ocurrencias dado el reporte "Análisis de Últ. Resultado" serían:
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupsAndClothsData.groupPercentages.map((group, index) => (
              <div key={index} className={`rounded-lg p-4 border-2 ${
                group.percentage > 0 ? 'border-green-500 bg-green-900/20' : 'border-gray-600 bg-gray-700'
              } ${index === 0 ? 'ring-2 ring-yellow-400' : ''}`}>
                <div className="text-xl font-bold text-white mb-2">GRUPO {group.group}</div>
                <div className="text-2xl font-bold text-yellow-400 mb-2">{group.percentage}%</div>
                <div className="text-sm text-gray-300 mb-2">Números:</div>
                <div className="text-xs text-gray-400">
                  {rouletteGroups[group.group as keyof typeof rouletteGroups].join(', ')}
                </div>
                {index === 0 && (
                  <div className="mt-2 text-xs text-yellow-400 font-bold">
                    ⭐ GRUPO CON MAYOR ACTIVIDAD
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-4 bg-blue-900 border border-blue-600 rounded-lg p-4">
            <p className="text-blue-200">
              Deducimos que la mayor actividad para el lanzamiento del siguiente sorteo se enfoca principalmente 
              en el grupo con mayor porcentaje{' '}
              <span className="font-bold text-red-400">{groupsAndClothsData.groupPercentages[0]?.group}</span>.
            </p>
          </div>
        </div>

        {/* Análisis de Paño */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Luego, observaremos lo que seria el paño.
          </h3>
          
          {/* Tabla de Porcentajes */}
          <div className="bg-gray-700 rounded-lg p-4 mb-6">
            <h4 className="text-md font-semibold text-white mb-4">Análisis de Porcentajes:</h4>
            
            {/* Docenas */}
            <div className="mb-4">
              <h5 className="text-sm font-semibold text-gray-300 mb-2">DOCENAS:</h5>
              <div className="grid grid-cols-3 gap-4">
                <div className={`text-center p-2 rounded ${
                  parseFloat(groupsAndClothsData.percentages.dozens.first) > 30 ? 'bg-green-900 border border-green-500' : 'bg-gray-600'
                }`}>
                  <div className="text-sm text-gray-300">1era Docena</div>
                  <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.dozens.first}%</div>
                </div>
                <div className={`text-center p-2 rounded ${
                  parseFloat(groupsAndClothsData.percentages.dozens.second) > 30 ? 'bg-green-900 border border-green-500' : 'bg-gray-600'
                }`}>
                  <div className="text-sm text-gray-300">2da Docena</div>
                  <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.dozens.second}%</div>
                </div>
                <div className={`text-center p-2 rounded ${
                  parseFloat(groupsAndClothsData.percentages.dozens.third) > 30 ? 'bg-green-900 border border-green-500' : 'bg-gray-600'
                }`}>
                  <div className="text-sm text-gray-300">3era Docena</div>
                  <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.dozens.third}%</div>
                </div>
              </div>
            </div>

            {/* Columnas */}
            <div className="mb-4">
              <h5 className="text-sm font-semibold text-gray-300 mb-2">COLUMNAS:</h5>
              <div className="grid grid-cols-3 gap-4">
                <div className={`text-center p-2 rounded ${
                  parseFloat(groupsAndClothsData.percentages.columns.first) > 30 ? 'bg-green-900 border border-green-500' : 'bg-gray-600'
                }`}>
                  <div className="text-sm text-gray-300">1era Columna</div>
                  <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.columns.first}%</div>
                </div>
                <div className={`text-center p-2 rounded ${
                  parseFloat(groupsAndClothsData.percentages.columns.second) > 30 ? 'bg-green-900 border border-green-500' : 'bg-gray-600'
                }`}>
                  <div className="text-sm text-gray-300">2da Columna</div>
                  <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.columns.second}%</div>
                </div>
                <div className={`text-center p-2 rounded ${
                  parseFloat(groupsAndClothsData.percentages.columns.third) > 30 ? 'bg-green-900 border border-green-500' : 'bg-gray-600'
                }`}>
                  <div className="text-sm text-gray-300">3era Columna</div>
                  <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.columns.third}%</div>
                </div>
              </div>
            </div>

            {/* Paridad y Colores */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h5 className="text-sm font-semibold text-gray-300 mb-2">PARIDAD:</h5>
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center p-2 bg-gray-600 rounded">
                    <div className="text-sm text-gray-300">PAR</div>
                    <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.parity.even}%</div>
                  </div>
                  <div className="text-center p-2 bg-gray-600 rounded">
                    <div className="text-sm text-gray-300">IMPAR</div>
                    <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.parity.odd}%</div>
                  </div>
                </div>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-gray-300 mb-2">COLORES:</h5>
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center p-2 bg-red-900 border border-red-500 rounded">
                    <div className="text-sm text-gray-300">ROJO</div>
                    <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.colors.red}%</div>
                  </div>
                  <div className="text-center p-2 bg-gray-800 border border-gray-500 rounded">
                    <div className="text-sm text-gray-300">NEGRO</div>
                    <div className="text-lg font-bold text-white">{groupsAndClothsData.percentages.colors.black}%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conclusión */}
          <div className="bg-green-900 border border-green-600 rounded-lg p-4">
            <h4 className="text-lg font-semibold text-green-400 mb-2">Conclusión del Análisis:</h4>
            <p className="text-green-200">
              Entre los porcentajes observados, notamos que hay mucha equidad entre ellos. Sin embargo, 
              lo más relevante es lo siguiente: 
              <span className="font-bold text-red-400">
                {groupsAndClothsData.percentages.columns.second}% columna 2da
              </span> y{' '}
              <span className="font-bold text-red-400">
                {groupsAndClothsData.percentages.dozens.third}% docena 3era
              </span>. 
              Los posibles números para el siguiente sorteo estarían dentro de ese rango de posibilidades 
              y la intersección con las zonas del comportamiento actual de la ruleta.
            </p>
          </div>
        </div>
      </div>

      {/* TOP GLOBALES */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          5TO PASO: REPORTE ESTADÍSTICAS TOP GLOBALES
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Los TOP'S son aquellos números destacados en una lotería. La aplicación, basada en su amplia base de datos, 
            clasifica y nos proporciona información sobre los números con mayor probabilidad de salir, 
            ya sea según el día, la fecha, el mes o el año.
          </p>
          
          <p className="text-gray-300 mb-4">
            La aplicación se actualiza constantemente, por lo que al finalizar la jornada del día de apuestas 
            (una hora después del último sorteo), podrás ver reflejada la información para el día siguiente. 
            Esto te permitirá evaluar tus jugadas tripletas desde la noche anterior para el próximo día.
          </p>
        </div>

        {/* TOP DIA */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            • TOP DIA
          </h3>
          
          <p className="text-gray-300 mb-4">
            En la siguiente tabla, encontrarás los números TOP con mayor ocurrencia en esta lotería 
            según día de la semana, en nuestro ejemplo, el {topGlobalesData.currentDay}.
          </p>
          
          {/* Tabla TOP DIA */}
          <div className="bg-gray-700 rounded-lg overflow-hidden">
            <div className="bg-blue-600 text-white p-4">
              <div className="grid grid-cols-4 gap-4 font-semibold">
                <div>Número</div>
                <div>Animal</div>
                <div>Cuota</div>
                <div>Últ. Día Relacionado</div>
              </div>
            </div>
            
            <div className="divide-y divide-gray-600">
              {topGlobalesData.topDia.map((item, index) => (
                <div key={index} className="grid grid-cols-4 gap-4 p-4 hover:bg-gray-600">
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">
                      {item.number === 0 ? '00' : item.number.toString().padStart(2, '0')}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-300">{item.animal}</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-bold px-2 py-1 rounded ${
                      item.cuota > 2.0 ? 'bg-red-600 text-white' : 'bg-gray-600 text-white'
                    }`}>
                      {item.cuota}%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-300">{item.ultimoDiaRelacionado}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-4 bg-green-900 border border-green-600 rounded-lg p-4">
            <p className="text-green-200">
              Seleccionaremos como más relevantes aquellos números que hayan salido en los últimos 1-3 {topGlobalesData.currentDay.toLowerCase()}, 
              sin descuidar los que tengan el mayor porcentaje de aparición.
            </p>
          </div>
        </div>

        {/* Números Más Relevantes */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Números Más Relevantes para el Próximo Sorteo
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {topGlobalesData.numerosRelevantes.map((item, index) => (
              <div key={index} className={`rounded-lg p-4 text-center border-2 ${
                item.daysSince <= 3 ? 'border-red-500 bg-red-900/20' : 'border-yellow-500 bg-yellow-900/20'
              }`}>
                <div className="text-2xl font-bold text-white mb-2">
                  {item.number === 0 ? '00' : item.number.toString().padStart(2, '0')}
                </div>
                <div className="text-sm text-gray-300 mb-2">{item.animal}</div>
                <div className="text-lg font-bold text-yellow-400 mb-1">{item.cuota}%</div>
                <div className="text-xs text-gray-400">{item.ultimoDiaRelacionado}</div>
                {item.daysSince <= 3 && (
                  <div className="mt-2 text-xs text-red-400 font-bold">
                    🔥 RECIENTE
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Resumen Estadístico */}
        <div className="bg-blue-900 border border-blue-600 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-blue-400 mb-2">Resumen Estadístico:</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-blue-200">
            <div>
              <div className="text-sm text-gray-300">Total de Resultados:</div>
              <div className="text-lg font-bold">{topGlobalesData.totalResults}</div>
            </div>
            <div>
              <div className="text-sm text-gray-300">Números TOP Identificados:</div>
              <div className="text-lg font-bold">{topGlobalesData.topDia.length}</div>
            </div>
            <div>
              <div className="text-sm text-gray-300">Números Más Relevantes:</div>
              <div className="text-lg font-bold">{topGlobalesData.numerosRelevantes.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ÚLTIMOS NÚMEROS SALIDOS */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Clock size={24} />
          ÚLTIMOS NÚMEROS SALIDOS
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Aquí puedes ver los últimos números que han salido en la ruleta seleccionada, 
            ordenados por fecha y hora de aparición.
          </p>
          
          {/* Últimos números de la API */}
          {apiNumbers && apiNumbers.length > 0 ? (
            <div className="bg-gray-700 rounded-lg p-4 mb-4">
              <h3 className="text-lg font-semibold text-white mb-3">Últimos {Math.min(apiNumbers.length, 20)} Números de la API:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {apiNumbers.slice(0, 20).map((entry, index) => (
                  <div key={index} className="bg-gray-600 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-white mb-1">
                      {entry.number === 0 ? '00' : entry.number.toString().padStart(2, '0')}
                    </div>
                    <div className="text-xs text-gray-300 mb-1">{entry.animal}</div>
                    <div className="text-xs text-yellow-400">
                      {new Date(entry.date).toLocaleDateString('es-ES', { 
                        day: '2-digit', 
                        month: '2-digit' 
                      })}
                    </div>
                    <div className="text-xs text-gray-400">{entry.time}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4 mb-4">
              <p className="text-yellow-200">
                No hay datos de la API disponibles. Usando datos locales.
              </p>
            </div>
          )}
          
          {/* Últimos números locales */}
          {processedResults.length > 0 && (
            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Últimos {Math.min(processedResults.length, 20)} Números Locales:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {processedResults.slice(-20).reverse().map((number, index) => (
                  <div key={index} className="bg-gray-600 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-white mb-1">
                      {number === 0 ? '00' : number.toString().padStart(2, '0')}
                    </div>
                    <div className="text-xs text-gray-300 mb-1">
                      {number === 0 ? 'Delfín' : 
                       number === 36 ? 'Ballena' : 
                       animalNames[number] || `Animal ${number}`}
                    </div>
                    <div className="text-xs text-yellow-400">
                      Hace {index} sorteos
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CALENDARIO DE INTENSIDAD */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          6TO PASO: REPORTE CALENDARIO DE INTENSIDAD
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            A través del siguiente calendario podrás visualizar los resultados de la semana completa (Lunes a Domingo) 
            de manera dinámica con niveles de intensidad en rendimiento. Es decir, los tonos rojo intenso corresponde a los números 
            que mayor salida han tenido los últimos 14 días, mientras que los tonos más claros corresponden a 
            números con poco rendimiento y trayectoria en los últimos 14 días.
          </p>
          
          <p className="text-gray-300 mb-4">
            En el calendario nos debemos apoyar para la evaluación final de nuestros números a concluir 
            basándonos sobre todo por el patrón de 'Ult. Aparición Días'. Incluye todos los días de la semana 
            ya que los sorteos se realizan de lunes a domingo.
          </p>
        </div>

        {/* Calendario de Intensidad */}
        {intensityCalendarData.hasData ? (
          <div className="bg-gray-700 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">Calendario de Intensidad - Datos Reales de la API</h3>
            
            {/* Tabla del Calendario */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="bg-gray-600 text-white p-2 text-left">Horario</th>
                    {intensityCalendarData.diasSemana.map((dia, index) => (
                      <th key={index} className="bg-gray-600 text-white p-2 text-center min-w-[80px]">
                        <div className="text-sm font-bold">{dia.dia}</div>
                        <div className="text-xs">{dia.fecha}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {intensityCalendarData.horarios.map((horario, horarioIndex) => (
                    <tr key={horarioIndex}>
                      <td className="bg-gray-600 text-white p-2 text-sm font-semibold">
                        {horario}
                      </td>
                      {intensityCalendarData.diasSemana.map((dia, diaIndex) => {
                        const dayData = intensityCalendarData.calendarData[diaIndex];
                        const hourData = dayData?.horarios[horarioIndex];
                        
                        if (!hourData || !hourData.hasData) {
                          return (
                            <td key={diaIndex} className="p-2 text-center border border-gray-500 bg-gray-500">
                              <div className="text-sm font-bold text-gray-400">N/D</div>
                              <div className="text-xs text-gray-400">Sin datos</div>
                            </td>
                          );
                        }
                        
                        const intensity = hourData.intensity;
                        
                        // Calcular color basado en intensidad
                        const getIntensityColor = (intensity: number) => {
                          if (intensity > 60) return 'bg-red-800 text-white'; // Alto
                          if (intensity > 30) return 'bg-red-600 text-white'; // Medio
                          if (intensity > 10) return 'bg-red-400 text-white'; // Bajo
                          return 'bg-red-200 text-gray-800'; // Muy bajo
                        };
                        
                        return (
                          <td key={diaIndex} className={`p-2 text-center border border-gray-500 ${getIntensityColor(intensity)}`}>
                            <div className="text-sm font-bold">
                              {hourData.number === 0 ? '00' : hourData.number.toString().padStart(2, '0')}
                            </div>
                            <div className="text-xs opacity-75">
                              {intensity}%
                            </div>
                            <div className="text-xs opacity-50">
                              ({hourData.count})
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-yellow-400 mb-2">Sin Datos de la API</h3>
            <div className="text-yellow-200 space-y-2">
              <p>No hay datos disponibles de la API para mostrar el calendario de intensidad.</p>
              <div className="bg-yellow-800 p-3 rounded">
                <p className="text-sm"><strong>Debug Info:</strong></p>
                <p className="text-sm">Ruleta seleccionada: {selectedRoulette}</p>
                <p className="text-sm">Cargando: {numbersLoading ? 'Sí' : 'No'}</p>
                <p className="text-sm">Error: {numbersError || 'Ninguno'}</p>
                <p className="text-sm">Datos recibidos: {apiNumbers?.length || 0} registros</p>
              </div>
              <p className="text-sm">
                Asegúrate de que la API esté funcionando en <code>http://localhost:3001/api/numbers?roulette={selectedRoulette}&limit=100&offset=0</code>
              </p>
            </div>
          </div>
        )}

        {/* Leyenda de Intensidad */}
        <div className="bg-gray-700 rounded-lg p-4 mb-6">
          <h4 className="text-md font-semibold text-white mb-3">Leyenda de Intensidad:</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-800 rounded"></div>
              <span className="text-sm text-gray-300">Alta Intensidad (60%+)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-600 rounded"></div>
              <span className="text-sm text-gray-300">Media Intensidad (30-60%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-400 rounded"></div>
              <span className="text-sm text-gray-300">Baja Intensidad (10-30%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-200 rounded"></div>
              <span className="text-sm text-gray-300">Muy Baja Intensidad (&lt;10%)</span>
            </div>
          </div>
        </div>

        {/* Análisis de Patrones */}
        {intensityCalendarData.hasData && (
          <div className="bg-blue-900 border border-blue-600 rounded-lg p-4 mb-6">
            <h4 className="text-lg font-semibold text-blue-400 mb-2">Análisis de Patrones por Intensidad:</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-blue-200">
              <div>
                <div className="text-sm text-gray-300">Números de Alta Intensidad:</div>
                <div className="text-lg font-bold">
                  {intensityCalendarData.calendarData.flatMap(day => day.horarios).filter(item => item.intensityLevel === 'high').length}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-300">Números de Media Intensidad:</div>
                <div className="text-lg font-bold">
                  {intensityCalendarData.calendarData.flatMap(day => day.horarios).filter(item => item.intensityLevel === 'medium').length}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-300">Números de Baja Intensidad:</div>
                <div className="text-lg font-bold">
                  {intensityCalendarData.calendarData.flatMap(day => day.horarios).filter(item => item.intensityLevel === 'low').length}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recomendaciones Finales */}
        <div className="bg-green-900 border border-green-600 rounded-lg p-4">
          <h4 className="text-lg font-semibold text-green-400 mb-2">Recomendaciones Finales:</h4>
          <p className="text-green-200 mb-2">
            Basándonos en el patrón de 'Ult. Aparición Días' y la intensidad mostrada en el calendario, 
            los números más recomendados para el próximo sorteo son aquellos que muestran:
          </p>
          <ul className="text-green-200 text-sm space-y-1">
            <li>• <strong>Alta intensidad</strong> en los últimos 14 días</li>
            <li>• <strong>Patrón consistente</strong> de aparición</li>
            <li>• <strong>Frecuencia equilibrada</strong> en diferentes horarios</li>
            <li>• <strong>Última aparición reciente</strong> (1-3 días)</li>
          </ul>
        </div>
      </div>

      {/* Sincronización con Lotterly */}
      <LotterlySyncStatus />

      {/* Configuración de Parámetros de IA */}
      <AIParameterConfig 
        parameters={aiParameters}
        onParametersChange={setAiParameters}
      />

      {/* Análisis con Gemini AI */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Brain size={24} />
          ANÁLISIS CON INTELIGENCIA ARTIFICIAL (GEMINI)
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Utilizando Gemini AI para analizar patrones avanzados, tendencias históricas y generar 
            recomendaciones inteligentes basadas en tu algoritmo personalizado y patrones identificados.
          </p>
          
          {geminiLoading && (
            <div className="bg-blue-900 border border-blue-600 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
                  <p className="text-blue-200">Analizando con IA...</p>
                  <p className="text-blue-300 text-sm">Gemini está procesando los patrones y datos históricos</p>
                </div>
              </div>
            </div>
          )}

          {geminiError && (
            <div className="bg-red-900 border border-red-600 rounded-lg p-4 mb-4">
              <h3 className="text-lg font-semibold text-red-400 mb-2">Error en Análisis de IA</h3>
              <p className="text-red-200">{geminiError}</p>
              <p className="text-red-300 text-sm mt-2">
                Verifica que la API key de Gemini esté configurada correctamente.
              </p>
            </div>
          )}

          {geminiAnalysis && (
            <>
              {/* Análisis de Gemini */}
              <div className="bg-gray-700 rounded-lg p-4 mb-4">
                <h3 className="text-lg font-semibold text-white mb-3">Análisis de IA:</h3>
                <p className="text-gray-300 mb-3">{geminiAnalysis.analysis}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-gray-600 rounded-lg p-3">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Confianza del Análisis:</h4>
                    <div className="text-2xl font-bold text-yellow-400">
                      {(geminiAnalysis.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                  
                  <div className="bg-gray-600 rounded-lg p-3">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">Patrones Detectados:</h4>
                    <div className="text-sm text-gray-300">
                      {geminiAnalysis.patterns.length} patrones identificados
                    </div>
                  </div>
                </div>

                <div className="bg-gray-600 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Razonamiento de la IA:</h4>
                  <p className="text-gray-300 text-sm">{geminiAnalysis.reasoning}</p>
                </div>

                <div className="bg-gray-600 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Parámetros Aplicados:</h4>
                  <p className="text-gray-300 text-sm">{geminiAnalysis.parameters}</p>
                </div>

                <div className="bg-gray-600 rounded-lg p-3">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Validación:</h4>
                  <p className="text-gray-300 text-sm">{geminiAnalysis.validation}</p>
                </div>
              </div>

              {/* Números Recomendados por IA */}
              {geminiAnalysis.recommendedNumbers.length > 0 && (
                <div className="bg-green-900 border border-green-600 rounded-lg p-4 mb-4">
                  <h3 className="text-lg font-semibold text-green-400 mb-3">
                    Números Recomendados por IA:
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {geminiAnalysis.recommendedNumbers.map((number: number, index: number) => (
                      <div key={index} className="bg-green-800 border border-green-500 rounded-lg p-3 text-center">
                        <div className="text-xl font-bold text-white mb-1">
                          {number === 0 ? '00' : number.toString().padStart(2, '0')}
                        </div>
                        <div className="text-xs text-green-200">
                          {number === 0 ? 'Delfín' : 
                           number === 36 ? 'Ballena' : 
                           animalNames[number] || `Animal ${number}`}
                        </div>
                        <div className="text-xs text-green-300 mt-1">
                          IA #{index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-sm text-green-200">
                    <strong>Recomendaciones generadas por Gemini AI</strong> basadas en análisis avanzado de patrones
                  </div>
                </div>
              )}

              {/* Patrones Identificados por IA */}
              {geminiAnalysis.patterns.length > 0 && (
                <div className="bg-purple-900 border border-purple-600 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-purple-400 mb-3">
                    Patrones Identificados por IA:
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {geminiAnalysis.patterns.map((pattern: string, index: number) => (
                      <div key={index} className="bg-purple-800 border border-purple-500 rounded-lg p-3">
                        <div className="text-sm text-purple-200">{pattern}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Análisis de Patrones Fijos */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          ANÁLISIS DE PATRONES FIJOS
        </h2>
        
        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Basándonos en patrones históricos identificados, estos son los números más recomendados 
            según las secuencias que han demostrado mayor frecuencia de aparición.
          </p>
          
          {patternAnalysis.patternMatches.length > 0 ? (
            <div className="bg-gray-700 rounded-lg p-4 mb-4">
              <h3 className="text-lg font-semibold text-white mb-3">Patrones Detectados:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patternAnalysis.patternMatches.map((match, index) => (
                  <div key={index} className="bg-gray-600 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm text-gray-300">Patrón {index + 1}</div>
                      <div className="text-sm font-bold text-yellow-400">
                        {(match.matchScore * 100).toFixed(1)}% confianza
                      </div>
                    </div>
                    <div className="text-lg font-bold text-white mb-2">
                      {match.sequence.map(num => num === 0 ? '00' : num.toString().padStart(2, '0')).join(' - ')}
                    </div>
                    <div className="text-sm text-gray-300">
                      Recomendaciones: {match.recommendedNumbers.map(num => 
                        num === 0 ? '00' : num.toString().padStart(2, '0')
                      ).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-yellow-900 border border-yellow-600 rounded-lg p-4 mb-4">
              <p className="text-yellow-200">
                No se detectaron patrones específicos en los datos actuales.
              </p>
            </div>
          )}

          {/* Números Recomendados por Patrones */}
          {patternAnalysis.recommendedNumbers.length > 0 && (
            <div className="bg-green-900 border border-green-600 rounded-lg p-4 mb-4">
              <h3 className="text-lg font-semibold text-green-400 mb-3">
                Números Recomendados por Patrones:
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {patternAnalysis.recommendedNumbers.slice(0, 12).map((number: number, index: number) => (
                  <div key={index} className="bg-green-800 border border-green-500 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-white mb-1">
                      {number === 0 ? '00' : number.toString().padStart(2, '0')}
                    </div>
                    <div className="text-xs text-green-200">
                      {number === 0 ? 'Delfín' : 
                       number === 36 ? 'Ballena' : 
                       animalNames[number] || `Animal ${number}`}
                    </div>
                    <div className="text-xs text-green-300 mt-1">
                      Patrón #{index + 1}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm text-green-200">
                <strong>Confianza del Análisis:</strong> {(patternAnalysis.confidence * 100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Predicciones Basadas en el Análisis */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
          <Target size={24} />
          PREDICCIONES BASADAS EN EL ANÁLISIS
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {predictions.map((prediction, index) => (
            <div key={prediction.number} className={`rounded-lg p-4 border-2 ${
              index < 3 ? 'border-yellow-500 bg-yellow-900/20' : 
              index < 6 ? 'border-green-500 bg-green-900/20' : 
              'border-blue-500 bg-blue-900/20'
            }`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="text-2xl font-bold text-white">{prediction.number}</div>
                  <div className="text-sm text-gray-300">{prediction.animal}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-yellow-400">{prediction.predictionScore}</div>
                  <div className="text-xs text-gray-400">puntos</div>
                </div>
              </div>
              
              <div className="text-xs text-gray-300 mb-2">
                <div>Días desde última aparición: <span className="font-bold">{prediction.daysSince}</span></div>
                <div>Frecuencia total: <span className="font-bold">{prediction.count}</span></div>
                <div>Grupo: <span className={`font-bold px-2 py-1 rounded text-xs ${getGroupColor(prediction.group)}`}>{prediction.group}</span></div>
              </div>
              
              <div className="text-xs text-gray-400 italic">
                {prediction.predictionReason}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}