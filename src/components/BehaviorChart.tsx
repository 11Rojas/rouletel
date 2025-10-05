'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Calendar, TrendingUp, Zap, AlertTriangle, Star, Target, Brain, Award } from 'lucide-react';

interface BehaviorChartProps {
  results: number[];
  historyData?: Array<{ fecha: string; hora: string; numero: string; animal: string }>;
}

interface TimeData {
  hours: number | null;
  days: number | null;
  draws: number | null;
  isRecent: boolean;
  lastAppearance?: string;
}

interface PatternPrediction {
  number: number;
  confidence: number;
  pattern: string;
  frequency: number;
  lastSeen?: string;
  probability: number;
}

export default function BehaviorChart({ results, historyData = [] }: BehaviorChartProps) {
  const [animatedNumbers, setAnimatedNumbers] = useState<Set<number>>(new Set());
  const [patternPredictions, setPatternPredictions] = useState<PatternPrediction[]>([]);
  
  // Get last 12 numbers from results
  const last12Numbers = results.slice(-12);
  
  // Helper function to parse date correctly
  const parseDate = (fecha: string, hora: string): Date | null => {
    try {
      if (!fecha || !hora) return null;
      
      // Handle different date formats
      let dateStr = fecha;
      if (fecha.includes('/')) {
        const parts = fecha.split('/');
        if (parts.length === 3) {
          // Convert dd/mm/yy to yyyy-mm-dd
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
          dateStr = `${year}-${month}-${day}`;
        }
      }
      
      // Parse time and convert to 24h format
      let timeStr = hora;
      if (hora.includes('am') || hora.includes('pm')) {
        const timeMatch = hora.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
        if (timeMatch) {
          let hours = parseInt(timeMatch[1]);
          const minutes = timeMatch[2];
          const period = timeMatch[3].toLowerCase();
          
          if (period === 'pm' && hours !== 12) hours += 12;
          if (period === 'am' && hours === 12) hours = 0;
          
          timeStr = `${hours.toString().padStart(2, '0')}:${minutes}`;
        }
      }
      
      const dateTime = new Date(`${dateStr}T${timeStr}:00`);
      return isNaN(dateTime.getTime()) ? null : dateTime;
    } catch (error) {
      console.warn('Error parsing date:', fecha, hora, error);
      return null;
    }
  };

  // Calculate precise time since last appearance using real dates
  const calculateTimeSinceLastAppearance = (number: number): TimeData => {
    // First try to find in historyData with real dates
    if (historyData && historyData.length > 0) {
      const normalizedNumber = number === 37 ? '00' : number.toString();
      const matchingEntries = historyData
        .filter(entry => entry && entry.numero === normalizedNumber)
        .map(entry => ({
          ...entry,
          parsedDate: parseDate(entry.fecha, entry.hora)
        }))
        .filter(entry => entry.parsedDate !== null)
        .sort((a, b) => {
          if (!a.parsedDate || !b.parsedDate) return 0;
          return b.parsedDate.getTime() - a.parsedDate.getTime();
        });

      if (matchingEntries.length > 0) {
        const lastEntry = matchingEntries[0];
        if (lastEntry.parsedDate) {
          const now = new Date();
          const diffMs = now.getTime() - lastEntry.parsedDate.getTime();
          const hoursAgo = Math.floor(diffMs / (1000 * 60 * 60));
          const daysAgo = Math.floor(hoursAgo / 24);
          
          return {
            hours: hoursAgo,
            days: daysAgo,
            draws: null, // Will calculate separately
            isRecent: hoursAgo <= 24,
            lastAppearance: `${lastEntry.fecha} ${lastEntry.hora}`
          };
        }
      }
    }
    
    // Fallback to results array calculation
    const lastIndex = results.lastIndexOf(number);
    if (lastIndex === -1) {
      return { hours: null, days: null, draws: null, isRecent: false };
    }
    
    const drawsAgo = results.length - lastIndex - 1;
    // Assuming each draw happens approximately every 2 hours
    const hoursAgo = drawsAgo * 2;
    const daysAgo = Math.floor(hoursAgo / 24);
    
    return {
      hours: hoursAgo,
      days: daysAgo,
      draws: drawsAgo,
      isRecent: hoursAgo <= 24
    };
  };

  // Animation effect for new numbers
  useEffect(() => {
    if (last12Numbers.length > 0) {
      const latestNumber = last12Numbers[last12Numbers.length - 1];
      setAnimatedNumbers(new Set([latestNumber]));
      
      const timer = setTimeout(() => {
        setAnimatedNumbers(new Set());
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [last12Numbers]);

  // Get enhanced color scheme with gradients
  const getTimeColor = (timeData: TimeData) => {
    const { hours, days } = timeData;
    if (hours === null || days === null) return 'from-gray-600 to-gray-700';
    
    let colorClass = '';
    if (hours <= 12) colorClass = 'from-emerald-500 to-green-600'; // Very recent (green)
    else if (hours <= 24) colorClass = 'from-orange-500 to-red-500';    // Recent (orange-red)
    else if (hours <= 48) colorClass = 'from-blue-500 to-indigo-600';   // 1-2 days (blue)
    else if (hours <= 72) colorClass = 'from-yellow-500 to-orange-500'; // 2-3 days (yellow-orange)
    else if (hours <= 96) colorClass = 'from-purple-500 to-pink-500';   // 3-4 days (purple)
    else colorClass = 'from-red-600 to-red-800'; // Very old (dark red)
    
    console.log('Color for hours:', hours, 'days:', days, 'color:', colorClass);
    return colorClass;
  };

  // Get border color for extra emphasis
  const getBorderColor = (timeData: TimeData) => {
    const { hours } = timeData;
    if (hours === null) return 'border-gray-500';
    
    if (hours <= 12) return 'border-emerald-400';
    if (hours <= 24) return 'border-orange-400';
    if (hours <= 48) return 'border-blue-400';
    if (hours <= 72) return 'border-yellow-400';
    if (hours <= 96) return 'border-purple-400';
    return 'border-red-400';
  };

  // Format time display with better formatting
  const formatTime = (timeData: TimeData) => {
    const { hours, days, draws } = timeData;
    if (hours === null || days === null) return { hoursText: '-', daysText: '-', drawsText: '-' };
    
    const hoursText = hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d ${hours % 24}h`;
    const daysText = days === 0 ? 'Hoy' : `${days}d`;
    const drawsText = draws !== null ? `${draws} jugadas` : '-';
    
    return { hoursText, daysText, drawsText };
  };

  // Calculate repetition patterns
  const calculateRepetitionPatterns = () => {
    const patterns: Array<{number: number, pattern: string, frequency: number}> = [];
    
    // Look for numbers that appear multiple times in the last 12
    const numberCounts: {[key: number]: number} = {};
    last12Numbers.forEach(num => {
      numberCounts[num] = (numberCounts[num] || 0) + 1;
    });
    
    // Find numbers with repetition
    Object.entries(numberCounts).forEach(([num, count]) => {
      if (count > 1) {
        const number = parseInt(num);
        patterns.push({
          number,
          pattern: `Repetido ${count} veces`,
          frequency: count
        });
      }
    });
    
    return patterns.sort((a, b) => b.frequency - a.frequency);
  };

  const repetitionPatterns = calculateRepetitionPatterns();

  // Calculate pattern-based predictions
  const calculatePatternPredictions = (): PatternPrediction[] => {
    const predictions: PatternPrediction[] = [];
    
    // Analyze patterns in the last 12 numbers
    const recentNumbers = last12Numbers;
    
    // Pattern 1: Numbers that haven't appeared recently (cold numbers)
    const coldNumbers: PatternPrediction[] = [];
    for (let i = 0; i <= 37; i++) {
      const timeData = calculateTimeSinceLastAppearance(i);
      if (timeData.hours && timeData.hours > 48) { // Haven't appeared in 2+ days
        const probability = Math.min(95, 20 + (timeData.hours / 24) * 5); // Higher probability for older numbers
        coldNumbers.push({
          number: i,
          confidence: Math.min(90, probability),
          pattern: `Número frío (${timeData.days}d sin salir)`,
          frequency: 1,
          lastSeen: timeData.lastAppearance,
          probability: probability
        });
      }
    }
    
    // Pattern 2: Numbers that appear frequently in recent draws
    const hotNumbers: PatternPrediction[] = [];
    const numberCounts: {[key: number]: number} = {};
    recentNumbers.forEach(num => {
      numberCounts[num] = (numberCounts[num] || 0) + 1;
    });
    
    Object.entries(numberCounts).forEach(([num, count]) => {
      if (count >= 2) { // Appeared 2+ times in last 12
        const number = parseInt(num);
        const probability = Math.min(85, 30 + count * 15);
        hotNumbers.push({
          number,
          confidence: Math.min(80, probability),
          pattern: `Número caliente (${count} veces en últimos 12)`,
          frequency: count,
          probability: probability
        });
      }
    });
    
    // Pattern 3: Sequential patterns (numbers that follow each other)
    const sequentialPatterns: PatternPrediction[] = [];
    for (let i = 0; i < recentNumbers.length - 1; i++) {
      const current = recentNumbers[i];
      const next = recentNumbers[i + 1];
      
      // Check if this sequence has appeared before
      const sequence = `${current}-${next}`;
      const sequenceCount = results.reduce((count, num, index) => {
        if (index < results.length - 1 && results[index + 1] === next && num === current) {
          return count + 1;
        }
        return count;
      }, 0);
      
      if (sequenceCount >= 2) {
        const probability = Math.min(75, 25 + sequenceCount * 10);
        sequentialPatterns.push({
          number: next,
          confidence: Math.min(70, probability),
          pattern: `Secuencia ${sequence} (${sequenceCount} veces)`,
          frequency: sequenceCount,
          probability: probability
        });
      }
    }
    
    // Pattern 4: Time-based patterns (numbers that appear at similar times)
    const timePatterns: PatternPrediction[] = [];
    if (historyData.length > 0) {
      const now = new Date();
      const currentHour = now.getHours();
      
      // Find numbers that frequently appear at similar hours
      const hourCounts: {[key: number]: {[key: number]: number}} = {};
      
      historyData.forEach(entry => {
        const parsedDate = parseDate(entry.fecha, entry.hora);
        if (parsedDate) {
          const hour = parsedDate.getHours();
          const number = parseInt(entry.numero === '00' ? '37' : entry.numero);
          
          if (!hourCounts[hour]) hourCounts[hour] = {};
          hourCounts[hour][number] = (hourCounts[hour][number] || 0) + 1;
        }
      });
      
      // Check current hour and nearby hours
      for (let hourOffset = -2; hourOffset <= 2; hourOffset++) {
        const checkHour = (currentHour + hourOffset + 24) % 24;
        if (hourCounts[checkHour]) {
          Object.entries(hourCounts[checkHour]).forEach(([num, count]) => {
            if (count >= 3) {
              const number = parseInt(num);
              const probability = Math.min(70, 20 + count * 8);
              timePatterns.push({
                number,
                confidence: Math.min(65, probability),
                pattern: `Patrón horario (${count} veces a las ${checkHour}h)`,
                frequency: count,
                probability: probability
              });
            }
          });
        }
      }
    }
    
    // Combine all patterns and sort by confidence
    const allPredictions = [...coldNumbers, ...hotNumbers, ...sequentialPatterns, ...timePatterns];
    
    // Remove duplicates and merge similar predictions
    const uniquePredictions = new Map<number, PatternPrediction>();
    
    allPredictions.forEach(pred => {
      if (uniquePredictions.has(pred.number)) {
        const existing = uniquePredictions.get(pred.number)!;
        // Take the higher confidence prediction
        if (pred.confidence > existing.confidence) {
          uniquePredictions.set(pred.number, pred);
        }
      } else {
        uniquePredictions.set(pred.number, pred);
      }
    });
    
    return Array.from(uniquePredictions.values())
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 12); // Top 12 predictions
  };

  // Get confidence color for predictions
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'from-red-500 to-red-700 border-red-400';
    if (confidence >= 70) return 'from-orange-500 to-orange-700 border-orange-400';
    if (confidence >= 60) return 'from-yellow-500 to-yellow-700 border-yellow-400';
    if (confidence >= 50) return 'from-green-500 to-green-700 border-green-400';
    return 'from-blue-500 to-blue-700 border-blue-400';
  };

  // Get confidence text color
  const getConfidenceTextColor = (confidence: number) => {
    if (confidence >= 80) return 'text-red-200';
    if (confidence >= 70) return 'text-orange-200';
    if (confidence >= 60) return 'text-yellow-200';
    if (confidence >= 50) return 'text-green-200';
    return 'text-blue-200';
  };

  // Update predictions when data changes
  useEffect(() => {
    const predictions = calculatePatternPredictions();
    setPatternPredictions(predictions);
  }, [results, historyData, last12Numbers]);

  // Debug info
  console.log('BehaviorChart Debug:', {
    resultsLength: results.length,
    historyDataLength: historyData?.length || 0,
    last12Numbers,
    hasHistoryData: historyData && historyData.length > 0,
    sampleTimeData: last12Numbers.slice(0, 3).map(num => ({
      number: num,
      timeData: calculateTimeSinceLastAppearance(num)
    }))
  });

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 rounded-2xl border-2 border-slate-600 shadow-2xl">
      {/* Main Title with enhanced styling */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent mb-2 flex items-center justify-center gap-3">
          <TrendingUp size={32} className="text-yellow-400" />
          Cuadro de comportamiento
          <Star size={32} className="text-yellow-400" />
        </h2>
        <p className="text-gray-400 text-lg">Últimos 12 sorteos - Análisis en tiempo real</p>
        <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-orange-400 mx-auto mt-3 rounded-full"></div>
        
        {/* Debug Info */}
        <div className="mt-4 p-3 bg-slate-800 rounded-lg border border-slate-600">
          <div className="text-sm text-gray-300 flex justify-center gap-6">
            <span>📊 Resultados: {results.length}</span>
            <span>📅 Historial: {historyData?.length || 0}</span>
            <span>🎯 Últimos 12: {last12Numbers.length}</span>
          </div>
        </div>
      </div>

      {/* Last Numbers Section with enhanced styling */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center gap-3">
          <Calendar size={24} className="text-blue-400" />
          <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Últimos números
          </span>
        </h3>
        <div className="flex gap-3 flex-wrap justify-center">
          {last12Numbers.map((number, index) => {
            const isAnimated = animatedNumbers.has(number);
            const isLatest = index === last12Numbers.length - 1;
            const timeData = calculateTimeSinceLastAppearance(number);
            const gradientClass = getTimeColor(timeData);
            const borderClass = getBorderColor(timeData);
            
            return (
              <div 
                key={index} 
                className={`
                  relative text-white px-4 py-3 rounded-xl text-center min-w-[60px] font-bold text-lg
                  border-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105
                  ${gradientClass ? `bg-gradient-to-br ${gradientClass}` : 'bg-gradient-to-br from-slate-700 to-slate-800'}
                  ${borderClass ? borderClass : 'border-slate-600'}
                  ${isAnimated ? 'animate-pulse ring-4 ring-yellow-400 ring-opacity-50' : ''}
                  ${isLatest ? 'ring-2 ring-green-400' : ''}
                `}
                title={`Número ${number === 37 ? '00' : number} - ${timeData.lastAppearance || 'Sin datos históricos'}`}
              >
                {number === 37 ? '00' : number}
                {isLatest && (
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-400 rounded-full animate-ping"></div>
                )}
                <div className="text-xs text-white opacity-80 mt-1">#{index + 1}</div>
                {timeData.isRecent && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Time Since Last Appearance Section with enhanced styling */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center gap-3">
          <Clock size={24} className="text-purple-400" />
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Tiempo desde última aparición
          </span>
        </h3>
        <div className="flex gap-3 flex-wrap justify-center">
          {last12Numbers.map((number, index) => {
            const timeData = calculateTimeSinceLastAppearance(number);
            const timeDisplay = formatTime(timeData);
            const gradientClass = getTimeColor(timeData);
            const borderClass = getBorderColor(timeData);
            const isAnimated = animatedNumbers.has(number);
            
            return (
              <div 
                key={index} 
                className={`
                  relative bg-gradient-to-br ${gradientClass} text-white px-4 py-3 rounded-xl text-center min-w-[70px] 
                  border-2 ${borderClass} shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105
                  ${isAnimated ? 'animate-bounce' : ''}
                `}
                title={timeData.lastAppearance ? `Última aparición: ${timeData.lastAppearance}` : ''}
              >
                <div className="text-sm font-bold">{timeDisplay.hoursText}</div>
                <div className="text-xs opacity-90">{timeDisplay.daysText}</div>
                {timeDisplay.drawsText !== '-' && (
                  <div className="text-xs opacity-75 mt-1">{timeDisplay.drawsText}</div>
                )}
                {timeData.isRecent && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Repetition Pattern Section with enhanced styling */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center gap-3">
          <Zap size={24} className="text-yellow-400" />
          <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
            Patrones de repetición
          </span>
        </h3>
        
        {repetitionPatterns.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {repetitionPatterns.map((pattern, index) => (
              <div 
                key={index} 
                className="relative bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 text-white p-4 rounded-xl text-center border-2 border-purple-400 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <div className="text-2xl font-bold mb-2">{pattern.number === 37 ? '00' : pattern.number}</div>
                <div className="text-sm font-semibold mb-1">{pattern.pattern}</div>
                <div className="text-xs text-purple-200 bg-purple-800 bg-opacity-50 px-2 py-1 rounded-full">
                  Frecuencia: {pattern.frequency}
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-black">{pattern.frequency}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8 bg-slate-800 rounded-xl border border-slate-600">
            <AlertTriangle size={48} className="mx-auto mb-3 text-gray-500" />
            <p className="text-lg">No hay patrones de repetición</p>
            <p className="text-sm">en los últimos 12 sorteos</p>
          </div>
        )}
      </div>

      {/* Pattern-Based Predictions Section */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center gap-3">
          <Brain size={24} className="text-purple-400" />
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Predicciones basadas en patrones
          </span>
        </h3>
        
        <div className="mb-4 p-4 bg-slate-800 rounded-lg border border-slate-600">
          <h4 className="font-bold text-purple-300 mb-2 flex items-center gap-2">
            <Target size={18} />
            Sistema de predicción inteligente
          </h4>
          <div className="text-sm text-gray-300 space-y-1">
            <p>• <span className="text-red-400 font-bold">Números fríos:</span> No han salido en 2+ días</p>
            <p>• <span className="text-orange-400 font-bold">Números calientes:</span> Aparecen frecuentemente en últimos 12</p>
            <p>• <span className="text-yellow-400 font-bold">Secuencias:</span> Patrones de números consecutivos</p>
            <p>• <span className="text-blue-400 font-bold">Patrones horarios:</span> Números que salen a horas similares</p>
          </div>
        </div>

        {patternPredictions.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {patternPredictions.map((prediction, index) => {
              const confidenceColor = getConfidenceColor(prediction.confidence);
              const textColor = getConfidenceTextColor(prediction.confidence);
              
              return (
                <div 
                  key={index} 
                  className={`
                    relative bg-gradient-to-br ${confidenceColor} text-white p-4 rounded-xl text-center border-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105
                  `}
                >
                  <div className="text-2xl font-bold mb-2">{prediction.number === 37 ? '00' : prediction.number}</div>
                  <div className={`text-sm font-semibold mb-1 ${textColor}`}>
                    {prediction.confidence.toFixed(1)}% confianza
                  </div>
                  <div className="text-xs text-white opacity-90 mb-2">
                    {prediction.pattern}
                  </div>
                  <div className="text-xs text-white opacity-75">
                    Frecuencia: {prediction.frequency}
                  </div>
                  {prediction.lastSeen && (
                    <div className="text-xs text-white opacity-60 mt-1">
                      Último: {prediction.lastSeen}
                    </div>
                  )}
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-black">#{index + 1}</span>
                  </div>
                  {prediction.confidence >= 80 && (
                    <div className="absolute -top-1 -left-1 w-4 h-4 bg-yellow-400 rounded-full animate-pulse"></div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8 bg-slate-800 rounded-xl border border-slate-600">
            <Brain size={48} className="mx-auto mb-3 text-gray-500" />
            <p className="text-lg">No hay predicciones disponibles</p>
            <p className="text-sm">Se necesitan más datos para generar patrones</p>
          </div>
        )}

        {/* Prediction Summary */}
        {patternPredictions.length > 0 && (
          <div className="mt-6 p-4 bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600">
            <h4 className="text-lg font-bold text-gray-200 mb-3 flex items-center gap-2">
              <Award size={20} className="text-yellow-400" />
              Resumen de predicciones
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400">
                  {patternPredictions.filter(p => p.confidence >= 80).length}
                </div>
                <div className="text-gray-300">Alta confianza (≥80%)</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-400">
                  {patternPredictions.filter(p => p.confidence >= 70 && p.confidence < 80).length}
                </div>
                <div className="text-gray-300">Media confianza (70-79%)</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">
                  {patternPredictions.filter(p => p.confidence >= 60 && p.confidence < 70).length}
                </div>
                <div className="text-gray-300">Moderada (60-69%)</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">
                  {patternPredictions.filter(p => p.confidence < 60).length}
                </div>
                <div className="text-gray-300">Baja confianza (&lt;60%)</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Legend */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-6 rounded-xl border border-slate-600">
        <h4 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
          <Star size={20} className="text-yellow-400" />
          Leyenda de colores
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
          <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-r from-emerald-500 to-green-600 rounded-full shadow-lg"></div>
            <span className="text-gray-200 font-medium">Muy reciente (≤12h)</span>
          </div>
          <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-lg"></div>
            <span className="text-gray-200 font-medium">Reciente (≤24h)</span>
          </div>
          <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full shadow-lg"></div>
            <span className="text-gray-200 font-medium">1-2 días</span>
          </div>
          <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full shadow-lg"></div>
            <span className="text-gray-200 font-medium">2-3 días</span>
          </div>
          <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg"></div>
            <span className="text-gray-200 font-medium">3-4 días</span>
          </div>
          <div className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-r from-red-600 to-red-800 rounded-full shadow-lg"></div>
            <span className="text-gray-200 font-medium">4+ días</span>
          </div>
        </div>
      </div>
    </div>
  );
}
