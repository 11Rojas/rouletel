const fs = require('fs');
const path = require('path');

// Función para insertar datos usando la API
async function insertData() {
  try {
    // Leer el archivo JSON
    const dataPath = path.join(__dirname, '..', 'selva_plus_data.json');
    const jsonData = fs.readFileSync(dataPath, 'utf8');
    const numbers = JSON.parse(jsonData);
    
    console.log(`📊 Cargando ${numbers.length} números de Selva Plus...`);
    
    // Insertar cada número usando la API
    let successCount = 0;
    let errorCount = 0;
    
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
          console.log(`✅ ${numberData.number} - ${numberData.animal} (${numberData.date} ${numberData.time})`);
        } else {
          errorCount++;
          console.error(`❌ Error: ${result.error}`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Error de conexión: ${error.message}`);
      }
      
      // Pequeña pausa para no sobrecargar la API
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('\n📈 Resumen:');
    console.log(`✅ Exitosos: ${successCount}`);
    console.log(`❌ Errores: ${errorCount}`);
    console.log(`📊 Total: ${numbers.length}`);
    
  } catch (error) {
    console.error('❌ Error general:', error.message);
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  console.log('🚀 Iniciando inserción de datos...');
  console.log('⚠️  Asegúrate de que el servidor esté ejecutándose en http://localhost:3000');
  insertData();
}

module.exports = { insertData };
