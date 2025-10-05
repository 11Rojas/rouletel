'use client';

import React, { useState } from 'react';

interface RouletteWheelProps {
  results: number[];
  daysData: { [key: number]: number };
}

const RouletteWheel: React.FC<RouletteWheelProps> = ({ results, daysData }) => {
  // American roulette numbers in wheel order (clockwise), including 00.
  // We map 00 to value 36 for data lookup consistency; label shows '00'.
  // value: 0..36 for numbers, and 37 reserved for '00'
  const wheelNumbers: { value: number; label: string }[] = [
    { value: 0, label: '0' },
    { value: 28, label: '28' },
    { value: 9, label: '9' },
    { value: 26, label: '26' },
    { value: 30, label: '30' },
    { value: 11, label: '11' },
    { value: 7, label: '7' },
    { value: 20, label: '20' },
    { value: 32, label: '32' },
    { value: 17, label: '17' },
    { value: 5, label: '5' },
    { value: 22, label: '22' },
    { value: 34, label: '34' },
    { value: 15, label: '15' },
    { value: 3, label: '3' },
    { value: 24, label: '24' },
    { value: 36, label: '36' },
    { value: 13, label: '13' },
    { value: 1, label: '1' },
    { value: 37, label: '00' },
    { value: 27, label: '27' },
    { value: 10, label: '10' },
    { value: 25, label: '25' },
    { value: 29, label: '29' },
    { value: 12, label: '12' },
    { value: 8, label: '8' },
    { value: 19, label: '19' },
    { value: 31, label: '31' },
    { value: 18, label: '18' },
    { value: 6, label: '6' },
    { value: 21, label: '21' },
    { value: 33, label: '33' },
    { value: 16, label: '16' },
    { value: 4, label: '4' },
    { value: 23, label: '23' },
    { value: 35, label: '35' },
    { value: 14, label: '14' },
    { value: 2, label: '2' },
  ];

  // "frequency" colorea por días sin salir; "groups" colorea por 6 sectores (a-f)
  const [colorMode, setColorMode] = useState<'frequency' | 'groups'>('groups');

  const getColorForDays = (days: number) => {
    if (days === 0) return 'bg-red-600 ring-4 ring-red-300'; // Último sorteo - muy brillante
    if (days <= 1) return 'bg-orange-500 ring-2 ring-orange-300'; // Muy reciente
    if (days <= 3) return 'bg-yellow-500 ring-1 ring-yellow-300'; // Reciente
    if (days <= 7) return 'bg-green-500'; // Normal
    if (days <= 14) return 'bg-blue-500'; // Frío
    return 'bg-gray-500'; // Muy frío
  };

  // Group mapping (American): A-F lists (00 mapped to 36).
  const groups: Record<string, number[]> = {
    a: [35, 14, 2, 0, 28, 9, 26],
    b: [30, 11, 7, 20, 32, 17],
    c: [5, 22, 34, 15, 3, 24],
    d: [36, 13, 1, 36, 27, 10, 25],
    e: [29, 12, 8, 19, 31, 18],
    f: [6, 21, 33, 16, 4, 23],
  };

  const getGroupLabelForNumber = (n: number): string => {
    for (const key of Object.keys(groups)) {
      if (groups[key].includes(n)) return key;
    }
    return 'a';
  };

  const getColorForGroupsByNumber = (n: number) => {
    const label = getGroupLabelForNumber(n);
    switch (label) {
      case 'a':
        return 'bg-rose-600';
      case 'b':
        return 'bg-amber-600';
      case 'c':
        return 'bg-emerald-600';
      case 'd':
        return 'bg-sky-600';
      case 'e':
        return 'bg-violet-600';
      case 'f':
        return 'bg-lime-600';
      default:
        return 'bg-gray-600';
    }
  };

  const sectorColorHex = (label: string) => {
    switch (label) {
      case 'a':
        return '#e11d48';
      case 'b':
        return '#d97706';
      case 'c':
        return '#059669';
      case 'd':
        return '#0284c7';
      case 'e':
        return '#7c3aed';
      case 'f':
        return '#65a30d';
      default:
        return '#6b7280';
    }
  };

  const sectorLabels = ['a', 'b', 'c', 'd', 'e', 'f'];

  const getTextColor = (days: number) => {
    return 'text-white';
  };

  // American color scheme: red/black pockets, green for 0 and 00
  const redNumbers = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const getPocketColorHex = (value: number, label: string) => {
    if (label === '0' || label === '00') return '#0f9d58'; // green
    return redNumbers.has(value) ? '#e11d2d' : '#000000'; // vivid red or true black
  };

  // Build conic-gradient wedges for each pocket
  const wedgeGradient = (() => {
    const n = wheelNumbers.length;
    const parts: string[] = [];
    for (let i = 0; i < n; i++) {
      const item = wheelNumbers[i];
      const start = (i * 100) / n;
      const end = ((i + 1) * 100) / n;
      parts.push(`${getPocketColorHex(item.value, item.label)} ${start}% ${end}%`);
    }
    return `conic-gradient(${parts.join(', ')})`;
  })();

  // Últimos 12 resultados para destacar en morado
  const last12Set = new Set(results.slice(-12));

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-xl font-bold text-yellow-400 mb-4">Ruleta Americana</h3>

      {/* Mode Switch */}
      <div className="flex items-center gap-2 mb-4 text-sm">
        <button
          onClick={() => setColorMode('groups')}
          className={`px-3 py-1 rounded ${
            colorMode === 'groups' ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          Colorear por grupos (6 sectores)
        </button>
        <button
          onClick={() => setColorMode('frequency')}
          className={`px-3 py-1 rounded ${
            colorMode === 'frequency' ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          Colorear por frecuencia
        </button>
      </div>
      
      {/* Legend */}
      {colorMode === 'groups' ? (
        <div className="flex flex-wrap gap-4 mb-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-rose-600 rounded"></div>
            <span className="text-gray-300">sector a</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-amber-600 rounded"></div>
            <span className="text-gray-300">sector b</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-emerald-600 rounded"></div>
            <span className="text-gray-300">sector c</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-sky-600 rounded"></div>
            <span className="text-gray-300">sector d</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-violet-600 rounded"></div>
            <span className="text-gray-300">sector e</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-lime-600 rounded"></div>
            <span className="text-gray-300">sector f</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4 mb-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-600 ring-2 ring-red-300 rounded"></div>
            <span className="text-gray-300">Último sorteo</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-500 ring-1 ring-orange-300 rounded"></div>
            <span className="text-gray-300">1 hora</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 ring-1 ring-yellow-300 rounded"></div>
            <span className="text-gray-300">2-3 horas</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-300">4-7 horas</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-300">8-14 horas</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-500 rounded"></div>
            <span className="text-gray-300">+14 horas</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded ring-2 ring-purple-400"></div>
            <span className="text-gray-300">Últimos 12 sorteos</span>
          </div>
        </div>
      )}

      {/* Roulette Wheel */}
      <div className="relative">
        <div className="w-[30rem] h-[30rem] rounded-full border-8 border-yellow-600 relative overflow-hidden">
          {/* American base wheel wedges (bigger wheel for better alignment) */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: wedgeGradient,
            }}
          />
          {/* Inner cutout to form ring (thin dark ring) */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, transparent 0 44%, rgba(0,0,0,0.6) 44% 45.5%, transparent 45.5% 100%)'
            }}
          />
          {/* Pocket separators */}
          {wheelNumbers.map((_, i) => {
            const angle = (i * 360) / wheelNumbers.length;
            return (
              <div
                key={`sep-${i}`}
                className="absolute bg-black/60"
                style={{
                  width: '1px',
                  height: '48%',
                  left: '50%',
                  top: '2%',
                  transformOrigin: 'bottom center',
                  transform: `translateX(-50%) rotate(${angle}deg)`
                }}
              />
            );
          })}

          {/* Sector labels removed in non-contiguous grouping */}

          {/* Separators removed */}
          {wheelNumbers.map((item, index) => {
            const angle = (index * 360) / wheelNumbers.length;
            const days = daysData[item.value] || 999;
            const pinBg = getPocketColorHex(item.value, item.label);
            
            const highlighted = last12Set.has(item.value);
            return (
              <div
                key={`${item.label}-${index}`}
                className={`absolute w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border border-white transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform cursor-pointer shadow-lg ${highlighted ? 'ring-4 ring-purple-400 ring-offset-2 ring-offset-black animate-pulse' : ''}`}
                style={{
                  left: `${50 + 43 * Math.cos((angle - 85.5) * Math.PI / 180)}%`,
                  top: `${50 + 43 * Math.sin((angle - 85.5) * Math.PI / 180)}%`,
                  backgroundColor: pinBg,
                  color: '#ffffff'
                }}
                title={
                  `Número ${item.label}: ${days} horas`
                }
              >
                {item.label}
              </div>
            );
          })}
          
          {/* Center circle (wide yellow disc) */}
          <div className="absolute top-1/2 left-1/2 rounded-full transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center shadow-inner"
               style={{ width: '18rem', height: '18rem', backgroundColor: '#f59e0b' }}>
            <div className="rounded-full flex items-center justify-center"
                 style={{ width: '14rem', height: '14rem', backgroundColor: '#fde047' }}>
              <span className="text-black font-bold text-lg">🎰</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouletteWheel;