const { insertHorariosData } = require('./insert_horarios_animalitos');
const { insertHorariosDirect } = require('./insert_horarios_direct');

// Configuración
const config = {
  // Método de inserción: 'api' o 'direct'
  method: 'api', // Cambiar a 'direct' para inserción directa a la DB
  
  // Configuración de la API
  apiUrl: 'http://localhost:3000',
  
  // Configuración de la base de datos (para método directo)
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/animalitos_db',
  
  // Archivo de datos
  dataFile: 'nuevos_horarios_animalitos_completo.json'
};

// Función principal
async function main() {
  console.log('🚀 Inserción de Horarios de Animalitos');
  console.log('=====================================\n');
  
  console.log(`📋 Configuración:`);
  console.log(`   Método: ${config.method}`);
  console.log(`   Archivo: ${config.dataFile}`);
  
  if (config.method === 'api') {
    console.log(`   API URL: ${config.apiUrl}`);
    console.log('\n⚠️  Asegúrate de que el servidor esté ejecutándose');
    console.log('💡 Para iniciar el servidor: npm run dev\n');
  } else {
    console.log(`   MongoDB: ${config.mongoUri}`);
    console.log('\n💾 Conectando directamente a la base de datos\n');
  }
  
  try {
    if (config.method === 'api') {
      await insertHorariosData();
    } else {
      await insertHorariosDirect();
    }
  } catch (error) {
    console.error('❌ Error durante la inserción:', error.message);
  }
}

// Mostrar ayuda
function showHelp() {
  console.log('📖 Uso del script de inserción de horarios:');
  console.log('');
  console.log('🔧 Configuración:');
  console.log('   - Edita el archivo scripts/insert_horarios_config.js');
  console.log('   - Cambia "method" a "api" o "direct"');
  console.log('');
  console.log('🚀 Ejecución:');
  console.log('   node scripts/insert_horarios_config.js');
  console.log('');
  console.log('📋 Métodos disponibles:');
  console.log('   api   - Usa la API REST (requiere servidor ejecutándose)');
  console.log('   direct - Conecta directamente a MongoDB');
  console.log('');
  console.log('💡 Recomendación: Usa "api" para desarrollo, "direct" para producción');
}

// Verificar argumentos
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  showHelp();
} else {
  main();
}

module.exports = { config, main, showHelp };
