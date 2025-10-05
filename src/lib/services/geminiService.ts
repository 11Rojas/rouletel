// Servicio para integración con Gemini AI
export interface GeminiAnalysis {
  recommendedNumbers: number[];
  analysis: string;
  confidence: number;
  reasoning: string;
  patterns: string[];
  parameters: string;
  validation: string;
}

export interface HistoricalData {
  number: number;
  date: string;
  time: string;
  animal: string;
}

export interface AIParameters {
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

export class GeminiService {
  private apiKey: string;
  private baseUrl: string = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  // Analizar patrones y generar recomendaciones usando Gemini
  async analyzePatternsAndRecommend(
    historicalData: HistoricalData[],
    userPatterns: string[],
    algorithm: string,
    parameters: AIParameters
  ): Promise<GeminiAnalysis> {
    try {
      const prompt = this.buildAnalysisPrompt(historicalData, userPatterns, algorithm, parameters);
      
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      return this.parseGeminiResponse(data);
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      return this.getFallbackRecommendations(historicalData);
    }
  }

  // Construir el prompt para Gemini
  private buildAnalysisPrompt(
    historicalData: HistoricalData[],
    userPatterns: string[],
    algorithm: string,
    parameters: AIParameters
  ): string {
    const recentNumbers = historicalData.map(entry => entry.number);
    const patternsText = userPatterns.join('\n');
    const excludedNumbers = [
      ...recentNumbers.slice(-parameters.excludeRecentDays),
      ...parameters.excludeLastNumbers
    ].filter((num, index, arr) => arr.indexOf(num) === index);
    
    return `
Eres un experto analista de patrones de lotería. Analiza los siguientes datos históricos y patrones para generar recomendaciones inteligentes.

DATOS HISTÓRICOS (últimos ${parameters.timeWindow} días):
${recentNumbers.join(', ')}

PATRONES IDENTIFICADOS POR EL USUARIO:
${patternsText}

ALGORITMO ESPECÍFICO DEL USUARIO:
${algorithm}


EVITA NUMEROS SALIDOS EL MISMO DIA
EVITA NUMEROS QUE SE REPITEN EN LOS ULTIMOS SORTEOS DEL MISMO DIA

PARÁMETROS DE ANÁLISIS:
- Profundidad de análisis: ${parameters.analysisDepth}
- Peso de patrones: ${parameters.patternWeight}
- Peso de frecuencia: ${parameters.frequencyWeight}
- Peso de tendencias: ${parameters.trendWeight}
- Máximo de recomendaciones: ${parameters.maxRecommendations}
- Confianza mínima: ${parameters.minConfidence}
- Enfoque en patrones: ${parameters.focusOnPatterns}
- Considerar frecuencia: ${parameters.considerFrequency}
- Considerar tendencias: ${parameters.considerTrends}
- Temperatura de creatividad: ${parameters.temperature}
- Nivel de creatividad: ${parameters.creativity}

PATRONES PERSONALIZADOS:
${parameters.customPatterns.join('\n')}

REGLAS PERSONALIZADAS:
${parameters.customRules.join('\n')}

INSTRUCCIONES ESPECÍFICAS:
1. Analiza los patrones con profundidad ${parameters.analysisDepth}
2. Aplica los pesos especificados: Patrones(${parameters.patternWeight}), Frecuencia(${parameters.frequencyWeight}), Tendencias(${parameters.trendWeight})
4. Enfócate en predecir el siguiente número en secuencias conocidas
5. Genera máximo ${parameters.maxRecommendations} recomendaciones
6. Solo incluye recomendaciones con confianza >= ${parameters.minConfidence}
7. Usa creatividad ${parameters.creativity} (temperatura: ${parameters.temperature})

RESPONDE EN FORMATO JSON:
{
  "recommendedNumbers": [lista de números recomendados],
  "analysis": "análisis detallado de los patrones encontrados",
  "confidence": 0.85,
  "reasoning": "explicación de por qué estos números tienen alta probabilidad",
  "patterns": ["patrón1", "patrón2", "patrón3"],
  "parameters": "resumen de parámetros aplicados",
  "validation": "validación de las recomendaciones"
}




IMPORTANTE:
- Los números deben estar entre 0-36
- EVITA NUMEROS SALIDOS EL MISMO DIA
- Enfócate en continuaciones de secuencias, no en repeticiones
- Aplica los parámetros de análisis especificados
- Explica tu razonamiento basado en los patrones del usuario
- Los juegos siempre tienen un patron de repeticion de numeros, es importante recordar eso, que identifiques el patron de repeticion de numeros y que lo utilices para generar las recomendaciones.
`;
  }

  // Parsear la respuesta de Gemini
  private parseGeminiResponse(data: any): GeminiAnalysis {
    try {
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) {
        throw new Error('No content in Gemini response');
      }

      // Extraer JSON de la respuesta
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      return {
        recommendedNumbers: parsed.recommendedNumbers || [],
        analysis: parsed.analysis || 'Análisis no disponible',
        confidence: parsed.confidence || 0.5,
        reasoning: parsed.reasoning || 'Razonamiento no disponible',
        patterns: parsed.patterns || [],
        parameters: parsed.parameters || 'Parámetros no especificados',
        validation: parsed.validation || 'Validación no disponible'
      };
    } catch (error) {
      console.error('Error parsing Gemini response:', error);
      return this.getFallbackRecommendations([]);
    }
  }

  // Recomendaciones de respaldo si Gemini falla
  private getFallbackRecommendations(historicalData: HistoricalData[]): GeminiAnalysis {
    const recentNumbers = historicalData.slice(-3).map(entry => entry.number);
    const allNumbers = Array.from({length: 37}, (_, i) => i);
    const availableNumbers = allNumbers.filter(num => !recentNumbers.includes(num));
    
    // Seleccionar números aleatorios que no hayan salido recientemente
    const shuffled = availableNumbers.sort(() => 0.5 - Math.random());
    const recommendedNumbers = shuffled.slice(0, 8);

    return {
      recommendedNumbers,
      analysis: 'Análisis de respaldo - selección aleatoria de números no recientes',
      confidence: 0.3,
      reasoning: 'Sistema de respaldo activado debido a problemas con la API de Gemini',
      patterns: ['Sistema de respaldo'],
      parameters: 'Parámetros de respaldo aplicados',
      validation: 'Validación de respaldo - selección aleatoria'
    };
  }

  // Analizar tendencias específicas
  async analyzeTrends(historicalData: HistoricalData[]): Promise<{
    hotNumbers: number[];
    coldNumbers: number[];
    trends: string[];
  }> {
    try {
      const prompt = `
Analiza las tendencias en estos datos de lotería:

DATOS HISTÓRICOS:
${historicalData.slice(-50).map(entry => `${entry.number} (${entry.date})`).join('\n')}

Identifica:
1. Números CALIENTES (aparecen frecuentemente en los últimos 20 sorteos)
2. Números FRÍOS (no han aparecido en los últimos 10 sorteos)
3. Tendencias generales

Responde en formato JSON:
{
  "hotNumbers": [números calientes],
  "coldNumbers": [números fríos],
  "trends": ["tendencia1", "tendencia2"]
}
`;

      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      const jsonMatch = content?.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        hotNumbers: [],
        coldNumbers: [],
        trends: ['Análisis no disponible']
      };
    } catch (error) {
      console.error('Error analyzing trends:', error);
      return {
        hotNumbers: [],
        coldNumbers: [],
        trends: ['Error en el análisis']
      };
    }
  }
}

// Instancia singleton del servicio
let geminiService: GeminiService | null = null;

export function getGeminiService(): GeminiService | null {
  if (!geminiService && process.env.NEXT_PUBLIC_GEMINI_API_KEY) {
    geminiService = new GeminiService(process.env.NEXT_PUBLIC_GEMINI_API_KEY);
  }
  return geminiService;
}

// Función helper para usar el servicio
export async function getGeminiRecommendations(
  historicalData: HistoricalData[],
  userPatterns: string[],
  algorithm: string,
  parameters: AIParameters
): Promise<GeminiAnalysis> {
  const service = getGeminiService();
  if (!service) {
    return {
      recommendedNumbers: [],
      analysis: 'Servicio de Gemini no configurado',
      confidence: 0,
      reasoning: 'API key no encontrada',
      patterns: [],
      parameters: 'Parámetros no aplicados',
      validation: 'Validación no disponible'
    };
  }

  return await service.analyzePatternsAndRecommend(historicalData, userPatterns, algorithm, parameters);
}
