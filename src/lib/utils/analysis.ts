import { INumber } from '../models/Number';

export interface AnalysisResult {
  totalNumbers: number;
  uniqueNumbers: number;
  frequencyByNumber: Record<number, number>;
  frequencyByAnimal: Record<string, number>;
  frequencyByRoulette: Record<string, number>;
  lastAppearance: Record<number, number>;
  hotNumbers: Array<{
    number: number;
    daysSince: number;
    frequency: number;
  }>;
  coldNumbers: Array<{
    number: number;
    daysSince: number;
    frequency: number;
  }>;
  recentNumbers: Array<{
    number: number;
    animal: string;
    date: Date;
    time: string;
    roulette: string;
  }>;
  topNumbers: Array<{
    number: number;
    frequency: number;
    daysSince: number;
  }>;
}

export function analyzeNumbers(numbers: INumber[], days: number = 14): AnalysisResult {
  const now = new Date();
  const dateLimit = new Date();
  dateLimit.setDate(now.getDate() - days);
  
  // Filtrar números dentro del rango de días
  const filteredNumbers = numbers.filter(num => num.date >= dateLimit);
  
  const result: AnalysisResult = {
    totalNumbers: filteredNumbers.length,
    uniqueNumbers: 0,
    frequencyByNumber: {},
    frequencyByAnimal: {},
    frequencyByRoulette: {},
    lastAppearance: {},
    hotNumbers: [],
    coldNumbers: [],
    recentNumbers: [],
    topNumbers: []
  };
  
  // Calcular frecuencias
  filteredNumbers.forEach(num => {
    result.frequencyByNumber[num.number] = (result.frequencyByNumber[num.number] || 0) + 1;
    result.frequencyByAnimal[num.animal] = (result.frequencyByAnimal[num.animal] || 0) + 1;
    result.frequencyByRoulette[num.roulette] = (result.frequencyByRoulette[num.roulette] || 0) + 1;
  });
  
  result.uniqueNumbers = Object.keys(result.frequencyByNumber).length;
  
  // Calcular última aparición por número
  const numberLastAppearance: Record<number, Date> = {};
  filteredNumbers.forEach(num => {
    if (!numberLastAppearance[num.number] || num.date > numberLastAppearance[num.number]) {
      numberLastAppearance[num.number] = num.date;
    }
  });
  
  // Calcular días desde última aparición
  Object.keys(numberLastAppearance).forEach(numStr => {
    const num = parseInt(numStr);
    const lastDate = numberLastAppearance[num];
    const daysSince = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    result.lastAppearance[num] = daysSince;
  });
  
  // Identificar números calientes (aparecieron en los últimos 3 días)
  Object.keys(result.lastAppearance).forEach(numStr => {
    const num = parseInt(numStr);
    const daysSince = result.lastAppearance[num];
    if (daysSince <= 3) {
      result.hotNumbers.push({
        number: num,
        daysSince,
        frequency: result.frequencyByNumber[num] || 0
      });
    }
  });
  
  // Identificar números fríos (no han aparecido en más de 7 días)
  Object.keys(result.lastAppearance).forEach(numStr => {
    const num = parseInt(numStr);
    const daysSince = result.lastAppearance[num];
    if (daysSince > 7) {
      result.coldNumbers.push({
        number: num,
        daysSince,
        frequency: result.frequencyByNumber[num] || 0
      });
    }
  });
  
  // Números recientes (últimos 10)
  result.recentNumbers = filteredNumbers
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 10)
    .map(num => ({
      number: num.number,
      animal: num.animal,
      date: num.date,
      time: num.time,
      roulette: num.roulette
    }));
  
  // Top números por frecuencia
  result.topNumbers = Object.entries(result.frequencyByNumber)
    .map(([number, frequency]) => ({
      number: parseInt(number),
      frequency,
      daysSince: result.lastAppearance[parseInt(number)] || 999
    }))
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 10);
  
  return result;
}

export function getRouletteGroups() {
  return {
    A: [35, 14, 2, 0, 28, 9, 26],
    B: [30, 11, 7, 20, 32, 17],
    C: [5, 22, 34, 15, 3, 24],
    D: [36, 13, 1, 0, 27, 10, 25],
    E: [29, 12, 8, 19, 31, 18],
    F: [6, 21, 33, 16, 4, 23]
  };
}

export function getGroupForNumber(number: number): string {
  const groups = getRouletteGroups();
  for (const [group, numbers] of Object.entries(groups)) {
    if (numbers.includes(number)) {
      return group;
    }
  }
  return '-';
}

export function getAnimalName(number: number): string {
  const animalNames = [
    'Delfín', 'Carnero', 'Toro', 'Ciempiés', 'Alacrán', 'León', 'Rana', 'Perico',
    'Ratón', 'Águila', 'Tigre', 'Gato', 'Caballo', 'Mono', 'Paloma', 'Zorro',
    'Oso', 'Pavo', 'Burro', 'Chivo', 'Cochino', 'Gallo', 'Camello', 'Cebra',
    'Iguana', 'Gallina', 'Vaca', 'Perro', 'Zamuro', 'Elefante', 'Caimán', 'Lapa',
    'Águila', 'Pescado', 'Venado', 'Pantera', 'Culebra', 'Ballena'
  ];
  
  if (number === 0) return 'Delfín';
  if (number === 36) return 'Ballena';
  return animalNames[number] || `Animal ${number}`;
}
