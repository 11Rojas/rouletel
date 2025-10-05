'use client';

import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface ResultsInputProps {
  onAddResult: (number: number) => void;
  onClearResults: () => void;
  results: number[];
}

const ResultsInput: React.FC<ResultsInputProps> = ({ onAddResult, onClearResults, results }) => {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const number = parseInt(inputValue);
    if (number >= 0 && number <= 36) {
      onAddResult(number);
      setInputValue('');
    }
  };

  const animalNames = [
    'Delfín', 'Carnero', 'Toro', 'Ciempiés', 'Alacrán', 'León', 'Rana', 'Perico',
    'Ratón', 'Águila', 'Tigre', 'Gato', 'Caballo', 'Mono', 'Paloma', 'Zorro',
    'Oso', 'Pavo', 'Burro', 'Chivo', 'Cochino', 'Gallo', 'Camello', 'Cebra',
    'Iguana', 'Gallina', 'Vaca', 'Perro', 'Zamuro', 'Elefante', 'Caimán', 'Lapa',
    'Águila', 'Pescado', 'Venado', 'Pantera', 'Culebra', 'Ballena' // 36 = Ballena (00)
  ];

  return (
    <div className="space-y-4">
      <div className="bg-gray-800 p-6 rounded-lg">
        <h3 className="text-xl font-bold text-yellow-400 mb-4">Ingresar Resultados</h3>
        
        {/* Quick input buttons for common numbers */}
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-2">Números frecuentes:</p>
          <div className="flex flex-wrap gap-2">
            {[0, 1, 3, 5, 6, 8, 9, 11, 14, 15, 21, 23, 26, 27, 30, 34].map(num => (
              <button
                key={num}
                onClick={() => {
                  onAddResult(num);
                }}
                className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-yellow-600 transition-colors text-sm"
              >
                {num}
              </button>
            ))}
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <input
            type="number"
            min="0"
            max="36"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Número (0-36)"
            className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-yellow-400 focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-yellow-600 text-black rounded hover:bg-yellow-500 transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            Agregar
          </button>
        </form>

        <button
          onClick={onClearResults}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-500 transition-colors flex items-center gap-2"
        >
          <X size={20} />
          Limpiar Todo
        </button>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg">
        <h3 className="text-xl font-bold text-yellow-400 mb-4">Últimos Resultados</h3>
        
        {results.length === 0 ? (
          <p className="text-gray-400">No hay resultados ingresados</p>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-8 gap-2">
              {results.slice(-16).reverse().map((number, index) => (
                <div
                  key={index}
                  className="bg-yellow-600 text-black px-3 py-2 rounded text-center font-bold"
                  title={`${animalNames[number]} (${number})`}
                >
                  {number}
                </div>
              ))}
            </div>
            <p className="text-gray-400 text-sm mt-2">
              Total de resultados: {results.length}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsInput;