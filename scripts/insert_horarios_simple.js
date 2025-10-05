const fs = require('fs');
const path = require('path');

// Función para insertar datos usando la API (método más simple)
async function insertHorariosSimple() {
  try {
    // Leer el archivo JSON de horarios
    const dataPath = path.join(__dirname, '..', 'nuevos_horarios_animalitos_completo.json');
    const jsonData = fs.readFileSync(dataPath, 'utf8');
    const numbers = JSON.parse(jsonData);
    
    console.log(`📊 Cargando ${numbers.length} números de Horarios de Animalitos...`);
    console.log(`📅 Período: ${numbers[0]?.date?.split('T')[0]} hasta ${numbers[numbers.length-1]?.date?.split('T')[0]}`);
    
    // Verificar si el servidor está ejecutándose
    console.log('🔍 Verificando servidor...');
    try {
      const response = await fetch('http://localhost:3001/api/numbers/stats');
      if (!response.ok) {
        throw new Error('Servidor no disponible');
      }
      console.log('✅ Servidor detectado');
    } catch (error) {
      console.log('❌ Servidor no disponible. Iniciando servidor...');
      console.log('💡 Por favor ejecuta en otra terminal: npm run dev');
      console.log('🔄 Reintentando en 5 segundos...');
      
      // Esperar 5 segundos y reintentar
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      try {
        const retryResponse = await fetch('http://localhost:3001/api/numbers/stats');
        if (!retryResponse.ok) {
          throw new Error('Servidor aún no disponible');
        }
        console.log('✅ Servidor detectado en segundo intento');
      } catch (retryError) {
        console.log('❌ No se puede conectar al servidor');
        console.log('💡 Asegúrate de ejecutar: npm run dev');
        return;
      }
    }
    
    // Insertar cada número usando la API
    let successCount = 0;
    let errorCount = 0;
    let duplicateCount = 0;
    
    console.log('\n🚀 Iniciando inserción de datos...\n');
    
    for (let i = 0; i < numbers.length; i++) {
      const numberData = numbers[i];
      
      try {
        const response = await fetch('http://localhost:3001/api/numbers', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(numberData),
        });
        
        const result = await response.json();
        
        if (result.success) {
          successCount++;
          const date = numberData.date.split('T')[0];
          console.log(`✅ ${numberData.number} - ${numberData.animal} (${date} ${numberData.time})`);
        } else if (result.error && result.error.includes('duplicate')) {
          duplicateCount++;
          console.log(`⚠️  Duplicado: ${numberData.number} - ${numberData.animal} (${numberData.date.split('T')[0]} ${numberData.time})`);
        } else {
          errorCount++;
          console.error(`❌ Error: ${result.error}`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Error de conexión: ${error.message}`);
      }
      
      // Mostrar progreso cada 50 registros
      if ((i + 1) % 50 === 0) {
        console.log(`📊 Progreso: ${i + 1}/${numbers.length} (${Math.round((i + 1) / numbers.length * 100)}%)`);
      }
      
      // Pequeña pausa para no sobrecargar la API
      await new Promise(resolve => setTimeout(resolve, 100));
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
  }
}

// Función principal
async function main() {
  console.log('🚀 Inserción de Horarios de Animalitos');
  console.log('=====================================\n');
  
  await insertHorariosSimple();
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = { insertHorariosSimple };
