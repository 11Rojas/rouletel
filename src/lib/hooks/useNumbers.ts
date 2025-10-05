import { useState, useEffect } from 'react';

export interface NumberData {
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

export interface StatsData {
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
    date: string;
    time: string;
    roulette: string;
  }>;
  topNumbers: Array<{
    number: number;
    frequency: number;
    daysSince: number;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export function useNumbers(roulette?: string, limit: number = 50) {
  const [numbers, setNumbers] = useState<NumberData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    const fetchNumbers = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const params = new URLSearchParams();
        if (roulette) params.append('roulette', roulette);
        params.append('limit', limit.toString());
        // Asegurar que obtenemos los últimos registros
        params.append('offset', '0');
        
        const response = await fetch(`/api/numbers?${params}`);
        const result: ApiResponse<NumberData[]> = await response.json();
        
        if (result.success) {
          setNumbers(result.data);
          setPagination(result.pagination);
        } else {
          setError(result.error || 'Error al cargar números');
        }
      } catch (err) {
        setError('Error de conexión');
        console.error('Error fetching numbers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNumbers();
  }, [roulette, limit]);

  return { numbers, loading, error, pagination };
}

export function useStats(roulette?: string, days: number = 14) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const params = new URLSearchParams();
        if (roulette) params.append('roulette', roulette);
        params.append('days', days.toString());
        
        const response = await fetch(`/api/numbers/stats?${params}`);
        const result: ApiResponse<StatsData> = await response.json();
        
        if (result.success) {
          setStats(result.data);
        } else {
          setError(result.error || 'Error al cargar estadísticas');
        }
      } catch (err) {
        setError('Error de conexión');
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [roulette, days]);

  return { stats, loading, error };
}

export async function createNumber(numberData: Omit<NumberData, '_id' | 'createdAt' | 'updatedAt'>) {
  try {
    const response = await fetch('/api/numbers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(numberData),
    });
    
    const result: ApiResponse<NumberData> = await response.json();
    return result;
  } catch (error) {
    console.error('Error creating number:', error);
    return { success: false, error: 'Error de conexión' };
  }
}

export async function updateNumber(id: string, numberData: Partial<NumberData>) {
  try {
    const response = await fetch('/api/numbers', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, ...numberData }),
    });
    
    const result: ApiResponse<NumberData> = await response.json();
    return result;
  } catch (error) {
    console.error('Error updating number:', error);
    return { success: false, error: 'Error de conexión' };
  }
}

export async function deleteNumber(id: string) {
  try {
    const response = await fetch(`/api/numbers?id=${id}`, {
      method: 'DELETE',
    });
    
    const result: ApiResponse<null> = await response.json();
    return result;
  } catch (error) {
    console.error('Error deleting number:', error);
    return { success: false, error: 'Error de conexión' };
  }
}
