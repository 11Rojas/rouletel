'use client';

import React from 'react';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface UpdateNotificationProps {
  isUpdating: boolean;
  lastUpdate: Date | null;
  error: string | null;
  onClose: () => void;
}

export default function UpdateNotification({ 
  isUpdating, 
  lastUpdate, 
  error, 
  onClose 
}: UpdateNotificationProps) {
  if (!isUpdating && !lastUpdate && !error) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm">
      {isUpdating && (
        <div className="bg-blue-600 text-white p-4 rounded-lg shadow-lg flex items-center gap-3">
          <Loader2 size={20} className="animate-spin" />
          <div>
            <p className="font-medium">Actualizando datos...</p>
            <p className="text-sm text-blue-200">Obteniendo resultados más recientes</p>
          </div>
        </div>
      )}

      {!isUpdating && lastUpdate && !error && (
        <div className="bg-green-600 text-white p-4 rounded-lg shadow-lg flex items-center gap-3">
          <CheckCircle size={20} />
          <div>
            <p className="font-medium">Datos actualizados</p>
            <p className="text-sm text-green-200">
              Última actualización: {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="ml-2 text-green-200 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-600 text-white p-4 rounded-lg shadow-lg flex items-center gap-3">
          <AlertCircle size={20} />
          <div>
            <p className="font-medium">Error al actualizar</p>
            <p className="text-sm text-red-200">{error}</p>
          </div>
          <button
            onClick={onClose}
            className="ml-2 text-red-200 hover:text-white"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
