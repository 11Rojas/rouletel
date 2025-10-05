import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database/connection';
import NumberModel from '@/lib/models/Number';

// GET - Obtener números
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const roulette = searchParams.get('roulette');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // Usar el modelo importado
    
    let query = {};
    if (roulette) {
      query = { roulette };
    }
    
    // Si no se especifica offset, obtener los últimos registros
    let numbers;
    if (offset === 0) {
      // Obtener los últimos registros sin offset
      numbers = await NumberModel
        .find(query)
        .sort({ date: -1, time: -1 })
        .limit(limit);
    } else {
      // Usar offset normal para paginación
      numbers = await NumberModel
        .find(query)
        .sort({ date: -1, time: -1 })
        .limit(limit)
        .skip(offset);
    }
    
    const total = await NumberModel.countDocuments(query);
    
    return NextResponse.json({
      success: true,
      data: numbers,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
    
  } catch (error) {
    console.error('Error obteniendo números:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST - Crear nuevo número
export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { number, animal, roulette, date, time, sorteo } = body;
    
    // Validaciones
    if (!number || !animal || !roulette || !date || !time || !sorteo) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos' },
        { status: 400 }
      );
    }
    
    // Usar el modelo importado
    
    const newNumber = new NumberModel({
      number,
      animal,
      roulette,
      date: new Date(date),
      time,
      sorteo
    });
    
    await newNumber.save();
    
    return NextResponse.json({
      success: true,
      data: newNumber,
      message: 'Número creado exitosamente'
    });
    
  } catch (error) {
    console.error('Error creando número:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// PUT - Actualizar número
export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { id, number, animal, roulette, date, time, sorteo } = body;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID es requerido' },
        { status: 400 }
      );
    }
    
    // Usar el modelo importado
    
    const updatedNumber = await NumberModel.findByIdAndUpdate(
      id,
      { number, animal, roulette, date: new Date(date), time, sorteo },
      { new: true }
    );
    
    if (!updatedNumber) {
      return NextResponse.json(
        { success: false, error: 'Número no encontrado' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: updatedNumber,
      message: 'Número actualizado exitosamente'
    });
    
  } catch (error) {
    console.error('Error actualizando número:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE - Eliminar número
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID es requerido' },
        { status: 400 }
      );
    }
    
    // Usar el modelo importado
    
    const deletedNumber = await NumberModel.findByIdAndDelete(id);
    
    if (!deletedNumber) {
      return NextResponse.json(
        { success: false, error: 'Número no encontrado' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Número eliminado exitosamente'
    });
    
  } catch (error) {
    console.error('Error eliminando número:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
