const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Importar el modelo
const Number = require('./../src/lib/models/Number');

// Función para insertar datos directamente en la base de datos
async function insertHorariosDirect() {
  try {
    // Conectar a MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/animalitos_db';
    await mongoose.connect(mongoUri);
    console.log('✅ Conectado a MongoDB');
    
    // Leer el archivo JSON de horarios
    const dataPath = path.join(__dirname, '..', 'nuevos_horarios_animalitos_completo.json');
    const jsonData = fs.readFileSync(dataPath, 'utf8');
    const numbers = JSON.parse(jsonData);
    
    console.log(`📊 Cargando ${numbers.length} números de Horarios de Animalitos...`);
    console.log(`📅 Período: ${numbers[0]?.date?.split('T')[0]} hasta ${numbers[numbers.length-1]?.date?.split('T')[0]}`);
    
    // Insertar datos en lotes para mejor rendimiento
    const batchSize = 50;
    let successCount = 0;
    let errorCount = 0;
    let duplicateCount = 0;
    
    for (let i = 0; i < numbers.length; i += batchSize) {
      const batch = numbers.slice(i, i + batchSize);
      
      try {
        // Usar insertMany con ordered: false para continuar aunque haya duplicados
        const result = await Number.insertMany(batch, { 
          ordered: false,
          rawResult: true 
        });
        
        successCount += result.insertedCount || 0;
        duplicateCount += (result.writeErrors || []).filter(err => err.code === 11000).length;
        
        console.log(`📦 Lote ${Math.floor(i/batchSize) + 1}: ${result.insertedCount || 0} insertados`);
        
      } catch (error) {
        if (error.code === 11000) {
          // Error de duplicado
          duplicateCount++;
          console.log(`⚠️  Duplicados encontrados en lote ${Math.floor(i/batchSize) + 1}`);
        } else {
          errorCount++;
          console.error(`❌ Error en lote ${Math.floor(i/batchSize) + 1}:`, error.message);
        }
      }
    }
    
    console.log('\n📈 Resumen de inserción:');
    console.log(`✅ Exitosos: ${successCount}`);
    console.log(`⚠️  Duplicados: ${duplicateCount}`);
    console.log(`❌ Errores: ${errorCount}`);
    console.log(`📊 Total procesados: ${numbers.length}`);
    
    if (successCount > 0) {
      console.log('\n🎉 ¡Datos de horarios de animalitos insertados exitosamente!');
    }
    
  } catch (error) {
    console.error('❌ Error general:', error.message);
  } finally {
    // Cerrar conexión
    await mongoose.disconnect();
    console.log('🔌 Conexión a MongoDB cerrada');
  }
}

// Función principal
async function main() {
  console.log('🚀 Iniciando inserción directa de datos de Horarios de Animalitos...');
  console.log('💾 Conectando directamente a la base de datos\n');
  
  await insertHorariosDirect();
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = { insertHorariosDirect };
