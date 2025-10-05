const fs = require('fs');
const path = require('path');

// Función para insertar datos de horarios de animalitos usando la API
async function insertHorariosData() {
  try {
    // Leer el archivo JSON de horarios
    const dataPath = path.join(__dirname, '..', 'nuevos_horarios_animalitos_completo.json');
    const jsonData = fs.readFileSync(dataPath, 'utf8');
    const numbers = JSON.parse(jsonData);
    
    console.log(`📊 Cargando ${numbers.length} números de Horarios de Animalitos...`);
    console.log(`📅 Período: ${numbers[0]?.date?.split('T')[0]} hasta ${numbers[numbers.length-1]?.date?.split('T')[0]}`);
    
    // Insertar cada número usando la API
    let successCount = 0;
    let errorCount = 0;
    let duplicateCount = 0;
    
    for (const numberData of numbers) {
      try {
        const response = await fetch('http://localhost:3000/api/numbers', {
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
      
      // Pequeña pausa para no sobrecargar la API
      await new Promise(resolve => setTimeout(resolve, 50));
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

// Función para verificar si el servidor está ejecutándose
async function checkServer() {
  try {
    const response = await fetch('http://localhost:3000/api/numbers/stats');
    if (response.ok) {
      console.log('✅ Servidor API detectado y funcionando');
      return true;
    }
  } catch (error) {
    console.log('❌ No se puede conectar al servidor API');
    return false;
  }
  return false;
}

// Función principal
async function main() {
  console.log('🚀 Iniciando inserción de datos de Horarios de Animalitos...');
  console.log('⚠️  Asegúrate de que el servidor esté ejecutándose en http://localhost:3000\n');
  
  const serverRunning = await checkServer();
  if (!serverRunning) {
    console.log('💡 Para iniciar el servidor, ejecuta: npm run dev');
    return;
  }
  
  await insertHorariosData();
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = { insertHorariosData, checkServer };
