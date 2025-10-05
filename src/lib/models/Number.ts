import mongoose, { Schema, Document } from 'mongoose';

export interface INumber extends Document {
  number: number;
  animal: string;
  roulette: string;
  date: Date;
  time: string;
  sorteo: string;
  externalId?: string;
  status?: string;
  source?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const NumberSchema: Schema = new Schema({
  number: {
    type: Number,
    required: [true, 'El número es requerido'],
    min: [0, 'El número debe ser mayor o igual a 0'],
    max: [36, 'El número debe ser menor o igual a 36']
  },
  animal: {
    type: String,
    required: [true, 'El animal es requerido'],
    trim: true
  },
  roulette: {
    type: String,
    required: [true, 'La ruleta es requerida'],
    trim: true,
    enum: ['Selva Plus', 'Lotto Activo', 'Lotto Rey', 'Lotto Int', 'Triple Zulia', 'selva-plus']
  },
  date: {
    type: Date,
    required: [true, 'La fecha es requerida']
  },
  time: {
    type: String,
    required: [true, 'La hora es requerida'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/, 'Formato de hora inválido (HH:MM o HH:MM:SS)']
  },
  sorteo: {
    type: String,
    required: [true, 'El sorteo es requerido'],
    trim: true
  },
  externalId: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    trim: true,
    default: 'PUBLISHED'
  },
  source: {
    type: String,
    trim: true,
    default: 'manual',
    enum: ['manual', 'lotterly', 'api']
  }
}, {
  timestamps: true,
  collection: 'numbers'
});

// Índices para optimizar consultas
NumberSchema.index({ roulette: 1, date: -1 });
NumberSchema.index({ number: 1, date: -1 });
NumberSchema.index({ date: -1, time: -1 });
NumberSchema.index({ roulette: 1, number: 1 });
NumberSchema.index({ externalId: 1 }, { unique: true, sparse: true });
NumberSchema.index({ source: 1, date: -1 });

// Middleware pre-save para validaciones adicionales
NumberSchema.pre('save', function(next) {
  // Validar que el número y animal coincidan
  const animalNames = [
    'Delfín', 'Carnero', 'Toro', 'Ciempiés', 'Alacrán', 'León', 'Rana', 'Perico',
    'Ratón', 'Águila', 'Tigre', 'Gato', 'Caballo', 'Mono', 'Paloma', 'Zorro',
    'Oso', 'Pavo', 'Burro', 'Chivo', 'Cochino', 'Gallo', 'Camello', 'Cebra',
    'Iguana', 'Gallina', 'Vaca', 'Perro', 'Zamuro', 'Elefante', 'Caimán', 'Lapa',
    'Águila', 'Pescado', 'Venado', 'Pantera', 'Culebra', 'Ballena'
  ];

  const doc = this as any;

  if (doc.number === 0 && doc.animal !== 'Delfín') {
    return next(new Error('El número 0 debe corresponder al animal Delfín'));
  }
  
  if (doc.number === 36 && doc.animal !== 'Ballena') {
    return next(new Error('El número 36 debe corresponder al animal Ballena'));
  }
  
  if (doc.number > 0 && doc.number < 36 && doc.animal !== animalNames[doc.number]) {
    return next(new Error(`El número ${doc.number} debe corresponder al animal ${animalNames[doc.number]}`));
  }

  next();
});

// Método estático para obtener estadísticas
NumberSchema.statics.getStats = async function(roulette?: string, days: number = 14) {
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - days);
  
  let query: any = { date: { $gte: dateLimit } };
  if (roulette) {
    query.roulette = roulette;
  }
  
  const numbers = await this.find(query).sort({ date: -1, time: -1 });
  
  return {
    totalNumbers: numbers.length,
    uniqueNumbers: Array.from(new Set(numbers.map((n: any) => n.number))).length,
    frequencyByNumber: numbers.reduce((acc: any, num: any) => {
      acc[num.number] = (acc[num.number] || 0) + 1;
      return acc;
    }, {}),
    frequencyByAnimal: numbers.reduce((acc: any, num: any) => {
      acc[num.animal] = (acc[num.animal] || 0) + 1;
      return acc;
    }, {}),
    frequencyByRoulette: numbers.reduce((acc: any, num: any) => {
      acc[num.roulette] = (acc[num.roulette] || 0) + 1;
      return acc;
    }, {}),
    recentNumbers: numbers.slice(0, 10)
  };
};

export default mongoose.models.Number || mongoose.model<INumber>('Number', NumberSchema);
