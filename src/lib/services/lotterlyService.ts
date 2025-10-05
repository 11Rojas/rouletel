// Servicio para interactuar con la API de Lotterly
export interface LotterlyResult {
  id: string;
  date: string;
  time: string;
  lottery_draw_number: string;
  status: string;
  product: {
    slug: string;
    name: string;
  };
  results: Array<{
    product_game_type: {
      slug: string;
      name: string;
    };
    result: string;
  }>;
  posts: Array<{
    x_account_handle: string;
    image: string;
    status: string;
    response_data: {
      id: string;
      text: string;
      edit_history_tweet_ids: string[];
    };
  }>;
  metadata: any;
}

export interface ProcessedLotterlyData {
  number: number;
  animal: string;
  date: string;
  time: string;
  roulette: string;
  sorteo: string;
  externalId: string;
  status: string;
}

export class LotterlyService {
  private baseUrl = 'https://api.lotterly.co/v1/results/selva-plus';
  
  // Obtener resultados de un día específico
  async getResultsByDate(date: string): Promise<LotterlyResult[]> {
    try {
      const response = await fetch(`${this.baseUrl}/?exact_date=${date}&extended=true`);
      
      if (!response.ok) {
        throw new Error(`Error fetching data: ${response.status}`);
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching Lotterly data:', error);
      throw error;
    }
  }
  
  // Obtener resultados del día actual
  async getTodayResults(): Promise<LotterlyResult[]> {
    const today = new Date().toISOString().split('T')[0];
    console.log(`🔍 Obteniendo resultados para el día: ${today}`);
    return this.getResultsByDate(today);
  }
  
  // Obtener resultados de los últimos días si no hay resultados del día actual
  async getRecentResults(days: number = 3): Promise<LotterlyResult[]> {
    const results: LotterlyResult[] = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      try {
        console.log(`🔍 Verificando resultados para: ${dateString}`);
        const dayResults = await this.getResultsByDate(dateString);
        if (dayResults.length > 0) {
          results.push(...dayResults);
          console.log(`📊 Encontrados ${dayResults.length} resultados para ${dateString}`);
        }
      } catch (error) {
        console.log(`⚠️ No se pudieron obtener resultados para ${dateString}`);
      }
    }
    
    // Ordenar por fecha y hora (más recientes primero)
    return results.sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`);
      const dateB = new Date(`${b.date} ${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });
  }
  
  // Obtener el último resultado disponible
  async getLatestResult(): Promise<LotterlyResult | null> {
    try {
      const results = await this.getTodayResults();
      if (results.length === 0) {
        return null;
      }
      
      // Ordenar por fecha y hora para obtener el más reciente
      const sortedResults = results.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`);
        const dateB = new Date(`${b.date} ${b.time}`);
        return dateB.getTime() - dateA.getTime();
      });
      
      return sortedResults[0];
    } catch (error) {
      console.error('Error getting latest result:', error);
      return null;
    }
  }
  
  // Procesar datos de Lotterly al formato interno
  processLotterlyData(lotterlyData: LotterlyResult[]): ProcessedLotterlyData[] {
    return lotterlyData.map(item => {
      const result = item.results[0];
      const number = parseInt(result.result);
      
      // Mapear número a animal
      const animalNames = [
        'Delfín', 'Carnero', 'Toro', 'Ciempiés', 'Alacrán', 'León', 'Rana', 'Perico',
        'Ratón', 'Águila', 'Tigre', 'Gato', 'Caballo', 'Mono', 'Paloma', 'Zorro',
        'Oso', 'Pavo', 'Burro', 'Chivo', 'Cochino', 'Gallo', 'Camello', 'Cebra',
        'Iguana', 'Gallina', 'Vaca', 'Perro', 'Zamuro', 'Elefante', 'Caimán', 'Lapa',
        'Águila', 'Pescado', 'Venado', 'Pantera', 'Culebra', 'Ballena'
      ];
      
      const animal = number === 0 ? 'Delfín' : 
                   number === 36 ? 'Ballena' : 
                   animalNames[number] || `Animal ${number}`;
      
      return {
        number,
        animal,
        date: item.date,
        time: item.time,
        roulette: 'Selva Plus',
        sorteo: item.lottery_draw_number,
        externalId: item.id,
        status: item.status
      };
    });
  }
  
  // Verificar si hay nuevos resultados
  async checkForNewResults(lastKnownId?: string): Promise<{
    hasNewResults: boolean;
    newResults: ProcessedLotterlyData[];
    latestId?: string;
  }> {
    try {
      const results = await this.getTodayResults();
      const processedResults = this.processLotterlyData(results);
      
      if (lastKnownId) {
        const newResults = processedResults.filter(result => 
          result.externalId !== lastKnownId
        );
        
        return {
          hasNewResults: newResults.length > 0,
          newResults,
          latestId: processedResults[0]?.externalId
        };
      }
      
      return {
        hasNewResults: processedResults.length > 0,
        newResults: processedResults,
        latestId: processedResults[0]?.externalId
      };
    } catch (error) {
      console.error('Error checking for new results:', error);
      return {
        hasNewResults: false,
        newResults: [],
        latestId: lastKnownId
      };
    }
  }
}

// Instancia singleton del servicio
let lotterlyService: LotterlyService | null = null;

export function getLotterlyService(): LotterlyService {
  if (!lotterlyService) {
    lotterlyService = new LotterlyService();
  }
  return lotterlyService;
}

// Función helper para sincronizar datos
export async function syncLotterlyData(): Promise<{
  success: boolean;
  newResults: ProcessedLotterlyData[];
  error?: string;
}> {
  try {
    const service = getLotterlyService();
    const today = new Date().toISOString().split('T')[0];
    console.log(`📅 Sincronizando datos del día actual: ${today}`);
    
    // Primero intentar obtener resultados del día actual
    let results = await service.getTodayResults();
    console.log(`📊 Encontrados ${results.length} resultados para el día ${today}`);
    
    // Si no hay resultados del día actual, buscar en los últimos 3 días
    if (results.length === 0) {
      console.log(`🔍 No hay resultados para hoy, buscando en los últimos días...`);
      results = await service.getRecentResults(3);
      console.log(`📊 Encontrados ${results.length} resultados en los últimos días`);
    }
    
    const processedResults = service.processLotterlyData(results);
    console.log(`✅ Procesados ${processedResults.length} resultados`);
    
    return {
      success: true,
      newResults: processedResults
    };
  } catch (error) {
    console.error('Error syncing Lotterly data:', error);
    return {
      success: false,
      newResults: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
