import { NextRequest, NextResponse } from 'next/server';
import { syncLotterlyData } from '@/lib/services/lotterlyService';
import connectDB from '@/lib/database/connection';
import Number from '@/lib/models/Number';

export async function POST(request: NextRequest) {
  try {
    // Conectar a la base de datos
    await connectDB();
    
    // Obtener datos de Lotterly
    const syncResult = await syncLotterlyData();
    
    if (!syncResult.success) {
      return NextResponse.json(
        { error: syncResult.error || 'Error syncing data' },
        { status: 500 }
      );
    }
    
    const newResults = syncResult.newResults;
    
    if (newResults.length === 0) {
      return NextResponse.json({
        message: 'No new results found',
        synced: 0,
        results: []
      });
    }
    
    // Guardar resultados en la base de datos
    const savedResults = [];
    
    for (const result of newResults) {
      try {
        // Verificar si ya existe
        const existingResult = await Number.findOne({
          externalId: result.externalId
        });
        
        if (existingResult) {
          console.log(`Result ${result.externalId} already exists, skipping`);
          continue;
        }
        
        // Crear nuevo registro
        const newNumber = new Number({
          number: result.number,
          animal: result.animal,
          date: result.date,
          time: result.time,
          roulette: result.roulette,
          sorteo: result.sorteo,
          externalId: result.externalId,
          status: result.status,
          source: 'lotterly'
        });
        
        const savedResult = await newNumber.save();
        savedResults.push(savedResult);
        
        console.log(`✅ Saved new result: ${result.number} (${result.animal}) at ${result.time}`);
      } catch (error: any) {
        if (error.code === 11000) {
          // Duplicate key error - this is expected and not a real error
          console.log(`⏭️ Skipped duplicate result: ${result.number} (${result.animal}) - already exists`);
        } else {
          console.error(`❌ Error saving result ${result.externalId}:`, error);
        }
        // Continuar con el siguiente resultado
      }
    }
    
    return NextResponse.json({
      message: 'Data synced successfully',
      synced: savedResults.length,
      total: newResults.length,
      skipped: newResults.length - savedResults.length,
      results: savedResults.map(result => ({
        id: result._id,
        number: result.number,
        animal: result.animal,
        date: result.date,
        time: result.time,
        externalId: result.externalId
      }))
    });
    
  } catch (error) {
    console.error('Error in sync-lotterly endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Conectar a la base de datos
    await connectDB();
    
    // Obtener los últimos resultados
    const latestResults = await Number.find({ source: 'lotterly' })
      .sort({ createdAt: -1 })
      .limit(10);
    
    return NextResponse.json({
      message: 'Latest results retrieved',
      results: latestResults.map(result => ({
        id: result._id,
        number: result.number,
        animal: result.animal,
        date: result.date,
        time: result.time,
        externalId: result.externalId,
        createdAt: result.createdAt
      }))
    });
    
  } catch (error) {
    console.error('Error in sync-lotterly GET endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
