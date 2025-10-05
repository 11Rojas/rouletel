'use client';

import { useState } from 'react';
import { Settings, Brain, Target, Zap } from 'lucide-react';

interface AIParameters {
  analysisDepth: 'shallow' | 'medium' | 'deep';
  patternWeight: number;
  frequencyWeight: number;
  trendWeight: number;
  excludeRecentDays: number;
  excludeSameDay: boolean;
  excludeLastNumbers: number[];
  maxRecommendations: number;
  minConfidence: number;
  focusOnPatterns: boolean;
  considerFrequency: boolean;
  considerTrends: boolean;
  customAlgorithm: string;
  customPatterns: string[];
  customRules: string[];
  timeWindow: number;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'all';
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday' | 'all';
  temperature: number;
  creativity: 'conservative' | 'balanced' | 'aggressive';
  validatePatterns: boolean;
  crossValidate: boolean;
  useHistoricalValidation: boolean;
}

interface AIParameterConfigProps {
  parameters: AIParameters;
  onParametersChange: (parameters: AIParameters) => void;
}

const PRESETS = {
  conservative: {
    analysisDepth: 'deep' as const,
    patternWeight: 0.8,
    frequencyWeight: 0.7,
    trendWeight: 0.2,
    minConfidence: 0.8,
    creativity: 'conservative' as const,
    temperature: 0.3
  },
  balanced: {
    analysisDepth: 'medium' as const,
    patternWeight: 0.6,
    frequencyWeight: 0.5,
    trendWeight: 0.4,
    minConfidence: 0.6,
    creativity: 'balanced' as const,
    temperature: 0.7
  },
  aggressive: {
    analysisDepth: 'shallow' as const,
    patternWeight: 0.4,
    frequencyWeight: 0.3,
    trendWeight: 0.6,
    minConfidence: 0.4,
    creativity: 'aggressive' as const,
    temperature: 0.9
  }
};

export default function AIParameterConfig({ parameters, onParametersChange }: AIParameterConfigProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced' | 'custom'>('basic');

  const applyPreset = (preset: keyof typeof PRESETS) => {
    const presetParams = PRESETS[preset];
    onParametersChange({ ...parameters, ...presetParams });
  };

  const updateParameter = (key: keyof AIParameters, value: any) => {
    onParametersChange({ ...parameters, [key]: value });
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <Settings size={24} className="text-yellow-400" />
        <h2 className="text-xl font-bold text-yellow-400">Configuración de Parámetros de IA</h2>
      </div>

      {/* Presets */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-3">Presets Rápidos:</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => applyPreset('conservative')}
            className="bg-blue-900 border border-blue-600 rounded-lg p-4 text-left hover:bg-blue-800"
          >
            <div className="flex items-center gap-2 mb-2">
              <Target size={20} className="text-blue-400" />
              <span className="font-semibold text-blue-400">Conservador</span>
            </div>
            <p className="text-sm text-blue-200">Análisis profundo, alta confianza, enfoque en patrones</p>
          </button>

          <button
            onClick={() => applyPreset('balanced')}
            className="bg-green-900 border border-green-600 rounded-lg p-4 text-left hover:bg-green-800"
          >
            <div className="flex items-center gap-2 mb-2">
              <Brain size={20} className="text-green-400" />
              <span className="font-semibold text-green-400">Equilibrado</span>
            </div>
            <p className="text-sm text-green-200">Balance entre patrones, frecuencia y tendencias</p>
          </button>

          <button
            onClick={() => applyPreset('aggressive')}
            className="bg-red-900 border border-red-600 rounded-lg p-4 text-left hover:bg-red-800"
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap size={20} className="text-red-400" />
              <span className="font-semibold text-red-400">Agresivo</span>
            </div>
            <p className="text-sm text-red-200">Análisis rápido, baja confianza, enfoque en tendencias</p>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('basic')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'basic' ? 'bg-yellow-600 text-white' : 'bg-gray-700 text-gray-300'
          }`}
        >
          Básico
        </button>
        <button
          onClick={() => setActiveTab('advanced')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'advanced' ? 'bg-yellow-600 text-white' : 'bg-gray-700 text-gray-300'
          }`}
        >
          Avanzado
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`px-4 py-2 rounded-lg ${
            activeTab === 'custom' ? 'bg-yellow-600 text-white' : 'bg-gray-700 text-gray-300'
          }`}
        >
          Personalizado
        </button>
      </div>

      {/* Basic Parameters */}
      {activeTab === 'basic' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Profundidad de Análisis
              </label>
              <select
                value={parameters.analysisDepth}
                onChange={(e) => updateParameter('analysisDepth', e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
              >
                <option value="shallow">Superficial (Rápido)</option>
                <option value="medium">Medio (Balanceado)</option>
                <option value="deep">Profundo (Detallado)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nivel de Creatividad
              </label>
              <select
                value={parameters.creativity}
                onChange={(e) => updateParameter('creativity', e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
              >
                <option value="conservative">Conservador</option>
                <option value="balanced">Equilibrado</option>
                <option value="aggressive">Agresivo</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Máximo de Recomendaciones: {parameters.maxRecommendations}
              </label>
              <input
                type="range"
                min="3"
                max="15"
                value={parameters.maxRecommendations}
                onChange={(e) => updateParameter('maxRecommendations', parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Confianza Mínima: {(parameters.minConfidence * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={parameters.minConfidence}
                onChange={(e) => updateParameter('minConfidence', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Advanced Parameters */}
      {activeTab === 'advanced' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Peso de Patrones: {(parameters.patternWeight * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={parameters.patternWeight}
                onChange={(e) => updateParameter('patternWeight', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Peso de Frecuencia: {(parameters.frequencyWeight * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={parameters.frequencyWeight}
                onChange={(e) => updateParameter('frequencyWeight', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Peso de Tendencias: {(parameters.trendWeight * 100).toFixed(0)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={parameters.trendWeight}
                onChange={(e) => updateParameter('trendWeight', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Días a Excluir: {parameters.excludeRecentDays}
              </label>
              <input
                type="range"
                min="1"
                max="7"
                value={parameters.excludeRecentDays}
                onChange={(e) => updateParameter('excludeRecentDays', parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Ventana de Tiempo: {parameters.timeWindow} días
              </label>
              <input
                type="range"
                min="7"
                max="90"
                value={parameters.timeWindow}
                onChange={(e) => updateParameter('timeWindow', parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={parameters.excludeSameDay}
                  onChange={(e) => updateParameter('excludeSameDay', e.target.checked)}
                  className="rounded"
                />
                <span className="text-gray-300">Excluir números del mismo día</span>
              </label>
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={parameters.focusOnPatterns}
                  onChange={(e) => updateParameter('focusOnPatterns', e.target.checked)}
                  className="rounded"
                />
                <span className="text-gray-300">Enfoque en patrones</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Custom Parameters */}
      {activeTab === 'custom' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Algoritmo Personalizado
            </label>
            <textarea
              value={parameters.customAlgorithm}
              onChange={(e) => updateParameter('customAlgorithm', e.target.value)}
              placeholder="Describe tu algoritmo personalizado aquí..."
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Patrones Personalizados (uno por línea)
            </label>
            <textarea
              value={parameters.customPatterns.join('\n')}
              onChange={(e) => updateParameter('customPatterns', e.target.value.split('\n').filter(p => p.trim()))}
              placeholder="15-24-33-29-26&#10;0-27-9-3-5-6&#10;..."
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Reglas Personalizadas (una por línea)
            </label>
            <textarea
              value={parameters.customRules.join('\n')}
              onChange={(e) => updateParameter('customRules', e.target.value.split('\n').filter(r => r.trim()))}
              placeholder="Si aparece 15, buscar 24&#10;Si aparece 0, buscar 27&#10;..."
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white h-24"
            />
          </div>
        </div>
      )}
    </div>
  );
}
