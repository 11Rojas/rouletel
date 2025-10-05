// Script simple para insertar datos en MongoDB
const mongoose = require('mongoose');

// Esquema simple
const NumberSchema = new mongoose.Schema({
  number: { type: Number, required: true },
  animal: { type: String, required: true },
  roulette: { type: String, required: true },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  sorteo: { type: String, required: true }
}, {
  timestamps: true
});

const NumberModel = mongoose.model('Number', NumberSchema);

// Datos de Selva Plus
const selvaPlusData = [
  { number: 6, animal: "León", roulette: "Selva Plus", date: "2025-09-15T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 13, animal: "Mono", roulette: "Selva Plus", date: "2025-09-16T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 8, animal: "Ratón", roulette: "Selva Plus", date: "2025-09-17T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 2, animal: "Toro", roulette: "Selva Plus", date: "2025-09-18T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 37, animal: "Culebra", roulette: "Selva Plus", date: "2025-09-19T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 0, animal: "Delfín", roulette: "Selva Plus", date: "2025-09-20T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 9, animal: "Águila", roulette: "Selva Plus", date: "2025-09-21T08:00:00.000Z", time: "08:00", sorteo: "Sorteo 1" },
  { number: 22, animal: "Camello", roulette: "Selva Plus", date: "2025-09-15T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 28, animal: "Zamuro", roulette: "Selva Plus", date: "2025-09-16T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 31, animal: "Caimán", roulette: "Selva Plus", date: "2025-09-17T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 36, animal: "Ballena", roulette: "Selva Plus", date: "2025-09-18T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 35, animal: "Venado", roulette: "Selva Plus", date: "2025-09-19T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 25, animal: "Gallina", roulette: "Selva Plus", date: "2025-09-20T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 36, animal: "Ballena", roulette: "Selva Plus", date: "2025-09-21T09:00:00.000Z", time: "09:00", sorteo: "Sorteo 2" },
  { number: 31, animal: "Caimán", roulette: "Selva Plus", date: "2025-09-15T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 35, animal: "Venado", roulette: "Selva Plus", date: "2025-09-16T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 22, animal: "Gallo", roulette: "Selva Plus", date: "2025-09-17T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 4, animal: "Alacrán", roulette: "Selva Plus", date: "2025-09-18T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 8, animal: "Ratón", roulette: "Selva Plus", date: "2025-09-19T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 24, animal: "Iguana", roulette: "Selva Plus", date: "2025-09-20T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 14, animal: "Caballo", roulette: "Selva Plus", date: "2025-09-21T10:00:00.000Z", time: "10:00", sorteo: "Sorteo 3" },
  { number: 25, animal: "Gallina", roulette: "Selva Plus", date: "2025-09-15T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 12, animal: "Gato", roulette: "Selva Plus", date: "2025-09-16T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 0, animal: "Delfín", roulette: "Selva Plus", date: "2025-09-17T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 33, animal: "Jirafa", roulette: "Selva Plus", date: "2025-09-18T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 22, animal: "Camello", roulette: "Selva Plus", date: "2025-09-19T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 22, animal: "Camello", roulette: "Selva Plus", date: "2025-09-20T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 13, animal: "Oso", roulette: "Selva Plus", date: "2025-09-21T11:00:00.000Z", time: "11:00", sorteo: "Sorteo 4" },
  { number: 36, animal: "Ballena", roulette: "Selva Plus", date: "2025-09-15T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 3, animal: "Ciempiés", roulette: "Selva Plus", date: "2025-09-16T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 13, animal: "Mono", roulette: "Selva Plus", date: "2025-09-17T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 25, animal: "Gallina", roulette: "Selva Plus", date: "2025-09-18T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 7, animal: "Rana", roulette: "Selva Plus", date: "2025-09-19T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 32, animal: "Lapa", roulette: "Selva Plus", date: "2025-09-20T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 1, animal: "Carnero", roulette: "Selva Plus", date: "2025-09-21T12:00:00.000Z", time: "12:00", sorteo: "Sorteo 5" },
  { number: 24, animal: "Iguana", roulette: "Selva Plus", date: "2025-09-15T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 2, animal: "Toro", roulette: "Selva Plus", date: "2025-09-16T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 24, animal: "Iguana", roulette: "Selva Plus", date: "2025-09-17T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 32, animal: "Lapa", roulette: "Selva Plus", date: "2025-09-18T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 34, animal: "Ardilla", roulette: "Selva Plus", date: "2025-09-19T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 28, animal: "Zamuro", roulette: "Selva Plus", date: "2025-09-20T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 20, animal: "Cochino", roulette: "Selva Plus", date: "2025-09-21T13:00:00.000Z", time: "13:00", sorteo: "Sorteo 6" },
  { number: 8, animal: "Ratón", roulette: "Selva Plus", date: "2025-09-15T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 21, animal: "Cebra", roulette: "Selva Plus", date: "2025-09-16T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 11, animal: "Tigre", roulette: "Selva Plus", date: "2025-09-17T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 14, animal: "Caballo", roulette: "Selva Plus", date: "2025-09-18T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 33, animal: "Jirafa", roulette: "Selva Plus", date: "2025-09-19T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 12, animal: "Gato", roulette: "Selva Plus", date: "2025-09-20T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 30, animal: "Pescado", roulette: "Selva Plus", date: "2025-09-21T14:00:00.000Z", time: "14:00", sorteo: "Sorteo 7" },
  { number: 0, animal: "Delfín", roulette: "Selva Plus", date: "2025-09-15T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 34, animal: "Ardilla", roulette: "Selva Plus", date: "2025-09-16T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 37, animal: "Culebra", roulette: "Selva Plus", date: "2025-09-17T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 8, animal: "Ratón", roulette: "Selva Plus", date: "2025-09-18T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 13, animal: "Oso", roulette: "Selva Plus", date: "2025-09-19T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 33, animal: "Jirafa", roulette: "Selva Plus", date: "2025-09-20T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 15, animal: "Paloma", roulette: "Selva Plus", date: "2025-09-21T15:00:00.000Z", time: "15:00", sorteo: "Sorteo 8" },
  { number: 1, animal: "Carnero", roulette: "Selva Plus", date: "2025-09-15T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 15, animal: "Paloma", roulette: "Selva Plus", date: "2025-09-16T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 6, animal: "León", roulette: "Selva Plus", date: "2025-09-17T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 31, animal: "Caimán", roulette: "Selva Plus", date: "2025-09-18T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 6, animal: "León", roulette: "Selva Plus", date: "2025-09-19T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 36, animal: "Ballena", roulette: "Selva Plus", date: "2025-09-20T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 33, animal: "Jirafa", roulette: "Selva Plus", date: "2025-09-21T16:00:00.000Z", time: "16:00", sorteo: "Sorteo 9" },
  { number: 4, animal: "Alacrán", roulette: "Selva Plus", date: "2025-09-15T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 9, animal: "Águila", roulette: "Selva Plus", date: "2025-09-16T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 7, animal: "Rana", roulette: "Selva Plus", date: "2025-09-17T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 24, animal: "Iguana", roulette: "Selva Plus", date: "2025-09-18T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 15, animal: "Paloma", roulette: "Selva Plus", date: "2025-09-19T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 13, animal: "Mono", roulette: "Selva Plus", date: "2025-09-20T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 21, animal: "Cebra", roulette: "Selva Plus", date: "2025-09-21T17:00:00.000Z", time: "17:00", sorteo: "Sorteo 10" },
  { number: 20, animal: "Cochino", roulette: "Selva Plus", date: "2025-09-15T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 21, animal: "Cebra", roulette: "Selva Plus", date: "2025-09-16T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 34, animal: "Ardilla", roulette: "Selva Plus", date: "2025-09-17T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 15, animal: "Paloma", roulette: "Selva Plus", date: "2025-09-18T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 22, animal: "Gallo", roulette: "Selva Plus", date: "2025-09-19T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 3, animal: "Ciempiés", roulette: "Selva Plus", date: "2025-09-20T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 16, animal: "Zorro", roulette: "Selva Plus", date: "2025-09-21T18:00:00.000Z", time: "18:00", sorteo: "Sorteo 11" },
  { number: 37, animal: "Culebra", roulette: "Selva Plus", date: "2025-09-15T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" },
  { number: 22, animal: "Gallo", roulette: "Selva Plus", date: "2025-09-16T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" },
  { number: 35, animal: "Venado", roulette: "Selva Plus", date: "2025-09-17T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" },
  { number: 13, animal: "Oso", roulette: "Selva Plus", date: "2025-09-18T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" },
  { number: 14, animal: "Caballo", roulette: "Selva Plus", date: "2025-09-19T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" },
  { number: 18, animal: "Perro", roulette: "Selva Plus", date: "2025-09-20T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" },
  { number: 19, animal: "Burro", roulette: "Selva Plus", date: "2025-09-21T19:00:00.000Z", time: "19:00", sorteo: "Sorteo 12" }
];

async function insertData() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ruleta-animalitos');
    console.log('✅ Conectado a MongoDB');
    
    // Limpiar datos existentes de Selva Plus
    await NumberModel.deleteMany({ roulette: 'Selva Plus' });
    console.log('🧹 Datos anteriores eliminados');
    
    // Insertar nuevos datos
    const result = await NumberModel.insertMany(selvaPlusData);
    console.log(`✅ ${result.length} números insertados exitosamente`);
    
    // Mostrar estadísticas
    const total = await NumberModel.countDocuments();
    const byRoulette = await NumberModel.aggregate([
      { $group: { _id: '$roulette', count: { $sum: 1 } } }
    ]);
    
    console.log('\n📊 Estadísticas:');
    console.log(`Total de números: ${total}`);
    byRoulette.forEach(stat => {
      console.log(`${stat._id}: ${stat.count} números`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado de MongoDB');
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  console.log('🚀 Iniciando inserción de datos de Selva Plus...');
  insertData();
}

module.exports = { insertData };
