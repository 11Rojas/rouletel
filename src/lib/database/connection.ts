import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ruleta-animalitos';

if (!MONGODB_URI) {
  throw new Error('Por favor define la variable de entorno MONGODB_URI en tu archivo .env.local');
}

/**
 * Global se usa aquí para mantener una conexión en caché a través de recargas de hot reload en desarrollo.
 * Esto previene que las conexiones crezcan exponencialmente durante el uso de API Routes.
 */
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ Conectado a MongoDB');
      return mongoose;
    }).catch((error) => {
      console.error('❌ Error conectando a MongoDB:', error);
      throw error;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;
