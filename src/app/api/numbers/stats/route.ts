import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database/connection';
import NumberModel from '@/lib/models/Number';
import { analyzeNumbers } from '@/lib/utils/analysis';

// GET - Obtener estadísticas
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const roulette = searchParams.get('roulette');
    const days = parseInt(searchParams.get('days') || '14');
    
    // Fecha límite
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);
    
    let query: any = { date: { $gte: dateLimit } };
    if (roulette) {
      query.roulette = roulette;
    }
    
    // Obtener todos los números en el rango de fechas
    const numbers = await NumberModel.find(query).sort({ date: -1, time: -1 });
    
    // Usar la función de análisis modular
    const stats = analyzeNumbers(numbers, days);
    
    return NextResponse.json({
      success: true,
      data: stats,
      period: `${days} días`,
      roulette: roulette || 'todas'
    });
    
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
