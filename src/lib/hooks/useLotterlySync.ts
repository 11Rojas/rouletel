import { useState, useEffect, useCallback } from 'react';

interface SyncResult {
  success: boolean;
  synced: number;
  results: Array<{
    id: string;
    number: number;
    animal: string;
    date: string;
    time: string;
    externalId: string;
  }>;
  error?: string;
}

interface UseLotterlySyncReturn {
  syncData: () => Promise<void>;
  isLoading: boolean;
  lastSync: Date | null;
  syncResult: SyncResult | null;
  error: string | null;
  autoSync: boolean;
  setAutoSync: (enabled: boolean) => void;
}

export function useLotterlySync(): UseLotterlySyncReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState(true);

  const syncData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/sync-lotterly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      setSyncResult(result);
      setLastSync(new Date());
      
      if (result.synced > 0) {
        console.log(`Sincronizados ${result.synced} nuevos resultados`);
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error syncing data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-sync cada 5 minutos si está habilitado
  useEffect(() => {
    if (!autoSync) return;
    
    const interval = setInterval(() => {
      syncData();
    }, 5 * 60 * 1000); // 5 minutos
    
    return () => clearInterval(interval);
  }, [autoSync, syncData]);

  // Sincronizar al cargar la página
  useEffect(() => {
    syncData();
  }, [syncData]);

  return {
    syncData,
    isLoading,
    lastSync,
    syncResult,
    error,
    autoSync,
    setAutoSync
  };
}
