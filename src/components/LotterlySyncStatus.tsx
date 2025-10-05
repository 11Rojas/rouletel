'use client';

import { useState } from 'react';
import { RefreshCw, CheckCircle, AlertCircle, Clock, Settings } from 'lucide-react';
import { useLotterlySync } from '@/lib/hooks/useLotterlySync';

export default function LotterlySyncStatus() {
  const {
    syncData,
    isLoading,
    lastSync,
    syncResult,
    error,
    autoSync,
    setAutoSync
  } = useLotterlySync();

  const [showSettings, setShowSettings] = useState(false);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getStatusColor = () => {
    if (error) return 'text-red-400';
    if (isLoading) return 'text-yellow-400';
    if (syncResult?.success) return 'text-green-400';
    return 'text-gray-400';
  };

  const getStatusIcon = () => {
    if (error) return <AlertCircle size={16} />;
    if (isLoading) return <RefreshCw size={16} className="animate-spin" />;
    if (syncResult?.success) return <CheckCircle size={16} />;
    return <Clock size={16} />;
  };

  const getStatusText = () => {
    if (error) return 'Error de sincronización';
    if (isLoading) return 'Sincronizando...';
    if (syncResult?.success) {
      if (syncResult.synced > 0) {
        return `${syncResult.synced} nuevos resultados`;
      }
      return 'Datos actualizados';
    }
    return 'Esperando sincronización';
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <RefreshCw size={20} />
          Sincronización con Lotterly
        </h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <Settings size={16} />
        </button>
      </div>

      {/* Estado de sincronización */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`flex items-center gap-2 ${getStatusColor()}`}>
          {getStatusIcon()}
          <span className="text-sm font-medium">{getStatusText()}</span>
        </div>
        
        <button
          onClick={syncData}
          disabled={isLoading}
          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
        >
          {isLoading ? 'Sincronizando...' : 'Sincronizar Ahora'}
        </button>
      </div>

      {/* Información de última sincronización */}
      {lastSync && (
        <div className="text-sm text-gray-400 mb-3">
          Última sincronización: {formatTime(lastSync)}
        </div>
      )}

      {/* Resultados de sincronización */}
      {syncResult && syncResult.synced > 0 && (
        <div className="bg-green-900 border border-green-600 rounded-lg p-3 mb-3">
          <h4 className="text-green-400 font-semibold mb-2">
            ✅ Nuevos Resultados Sincronizados
          </h4>
          <div className="text-sm text-green-200">
            Se agregaron {syncResult.synced} nuevos resultados a la base de datos
          </div>
          {syncResult.results.length > 0 && (
            <div className="mt-2">
              <div className="text-xs text-green-300 mb-1">Últimos resultados:</div>
              <div className="flex flex-wrap gap-1">
                {syncResult.results.slice(0, 5).map((result, index) => (
                  <span
                    key={index}
                    className="bg-green-800 text-green-100 px-2 py-1 rounded text-xs"
                  >
                    {result.number} ({result.animal})
                  </span>
                ))}
                {syncResult.results.length > 5 && (
                  <span className="text-green-300 text-xs">
                    +{syncResult.results.length - 5} más
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error de sincronización */}
      {error && (
        <div className="bg-red-900 border border-red-600 rounded-lg p-3 mb-3">
          <h4 className="text-red-400 font-semibold mb-2">
            ❌ Error de Sincronización
          </h4>
          <div className="text-sm text-red-200">{error}</div>
        </div>
      )}

      {/* Configuración */}
      {showSettings && (
        <div className="bg-gray-700 rounded-lg p-3">
          <h4 className="text-white font-semibold mb-3">Configuración de Sincronización</h4>
          
          <div className="flex items-center gap-3 mb-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={autoSync}
                onChange={(e) => setAutoSync(e.target.checked)}
                className="rounded"
              />
              <span className="text-gray-300 text-sm">
                Sincronización automática cada 5 minutos
              </span>
            </label>
          </div>
          
          <div className="text-xs text-gray-400">
            La sincronización automática obtiene los últimos resultados de la API de Lotterly
            y los guarda en la base de datos local.
          </div>
        </div>
      )}

      {/* Información de la API */}
      <div className="text-xs text-gray-500 mt-3">
        Datos obtenidos de{' '}
        <a
          href="https://api.lotterly.co"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 hover:text-blue-300"
        >
          api.lotterly.co
        </a>
        {' '}para Selva Plus
      </div>
    </div>
  );
}
