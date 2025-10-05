'use client';

import React, { useState, useEffect } from 'react';
import { Dices, BarChart3, Target, Settings } from 'lucide-react';
import RouletteWheel from '@/components/RouletteWheel';
import ResultsInput from '@/components/ResultsInput';
import FrequencyAnalysis from '@/components/FrequencyAnalysis';
import BehaviorChart from '@/components/BehaviorChart';

export default function Home() {
  const [selectedRoulette, setSelectedRoulette] = useState(1);
  const [results, setResults] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState('wheel');
  const [lastResult, setLastResult] = useState<number | undefined>(undefined);

  const roulettes = [
    { id: 1, name: 'Selva Plus', color: 'bg-purple-600' },
    { id: 2, name: 'Lotto Activo', color: 'bg-blue-600' },
    { id: 3, name: 'Lotto Rey', color: 'bg-red-600' },
    { id: 4, name: 'Lotto Int', color: 'bg-orange-600' },
    { id: 5, name: 'Triple Zulia', color: 'bg-yellow-600' }
  ];

  // Load data from localStorage
  useEffect(() => {
    const savedResults = localStorage.getItem(`roulette-${selectedRoulette}-results`);
    if (savedResults) {
      setResults(JSON.parse(savedResults));
    } else {
      // Initialize with Selva Plus sample data if it's roulette 1 and no saved data
      if (selectedRoulette === 1) {
        const sampleResults = [15, 14, 6, 26, 1, 27, 8, 0, 6, 11, 5, 21, 9, 34, 14, 0, 3, 15, 30, 0, 23];
        setResults(sampleResults);
      } else {
        setResults([]);
      }
    }
  }, [selectedRoulette]);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem(`roulette-${selectedRoulette}-results`, JSON.stringify(results));
  }, [results, selectedRoulette]);


  // Calculate hours since last appearance for each number (0..37, where 37 => '00')
  const calculateDaysData = () => {
    const daysData: { [key: number]: number } = {};

    for (let i = 0; i <= 37; i++) {
      const lastIndex = results.lastIndexOf(i);
      if (lastIndex === -1) {
        daysData[i] = 999; // Never appeared
      } else {
        daysData[i] = results.length - lastIndex - 1;
      }
    }

    return daysData;
  };

  const daysData = calculateDaysData();

  const handleAddResult = (number: number) => {
    setResults(prev => [...prev, number]);
    setLastResult(number);
  };

  const handleClearResults = () => {
    if (window.confirm('¿Está seguro de que desea limpiar todos los resultados?')) {
      setResults([]);
    }
  };


  const currentRoulette = roulettes.find(r => r.id === selectedRoulette);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-yellow-400 flex items-center gap-3">
                <Dices size={32} />
                Bot de Apuestas Animalitos - Selva Plus
              </h1>
              <p className="text-gray-400 mt-1">Análisis profesional de resultados y tendencias</p>
            </div>
          </div>
        </div>
      </div>

      {/* Roulette Selection */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-lg font-semibold text-gray-300 mb-3">Seleccionar Ruleta:</h2>
          <div className="flex flex-wrap gap-3">
            {roulettes.map(roulette => (
              <button
                key={roulette.id}
                onClick={() => setSelectedRoulette(roulette.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedRoulette === roulette.id
                    ? `${roulette.color} text-white shadow-lg scale-105`
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {roulette.name}
              </button>
            ))}
          </div>
          <div className="mt-3 text-yellow-400 font-medium">
            Ruleta activa: {currentRoulette?.name}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('wheel')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'wheel' ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <Target size={20} />
              Ruleta Visual
            </button>
            <button
              onClick={() => setActiveTab('input')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'input' ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <Settings size={20} />
              Ingresar Datos
            </button>
            <button
              onClick={() => setActiveTab('analysis')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'analysis' ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <BarChart3 size={20} />
              Análisis
            </button>
            <button
              onClick={() => setActiveTab('behavior')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'behavior' ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <Target size={20} />
              Cuadro de Comportamiento
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        {activeTab === 'wheel' && (
          <div className="flex justify-center">
            <RouletteWheel results={results} daysData={daysData} />
          </div>
        )}

        {activeTab === 'input' && (
          <ResultsInput
            onAddResult={handleAddResult}
            onClearResults={handleClearResults}
            results={results}
          />
        )}

        {activeTab === 'analysis' && (
          <FrequencyAnalysis 
            selectedRoulette={currentRoulette?.name || 'Selva Plus'} 
            results={results} 
            daysData={daysData} 
          />
        )}

        {activeTab === 'behavior' && (
          <BehaviorChart results={results} />
        )}

      </div>

      {/* Footer */}
      <div className="bg-gray-800 border-t border-gray-700 p-4 mt-8">
        <div className="max-w-7xl mx-auto text-center text-gray-400">
          <p>Bot de Apuestas Animalitos - Selva Plus - Análisis Profesional de Tendencias</p>
          <p className="text-sm mt-1">Los datos se guardan automáticamente por ruleta</p>
        </div>
      </div>

    </div>
  );
}
