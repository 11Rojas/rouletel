const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Función para insertar datos en SQLite (alternativa a MongoDB)
async function insertHorariosSQLite() {
  return new Promise((resolve, reject) => {
    // Crear o abrir base de datos
    const dbPath = path.join(__dirname, '..', 'animalitos.db');
    const db = new sqlite3.Database(dbPath);
    
    console.log('📊 Creando base de datos SQLite...');
    
    // Crear tabla si no existe
    db.serialize(() => {
      db.run(`CREATE TABLE IF NOT EXISTS numbers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        number INTEGER NOT NULL,
        animal TEXT NOT NULL,
        roulette TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        sorteo TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);
      
      // Crear índices
      db.run('CREATE INDEX IF NOT EXISTS idx_roulette ON numbers(roulette)');
      db.run('CREATE INDEX IF NOT EXISTS idx_date ON numbers(date)');
      db.run('CREATE INDEX IF NOT EXISTS idx_number ON numbers(number)');
      
      console.log('✅ Tabla creada exitosamente');
      
      // Leer datos del JSON
      const dataPath = path.join(__dirname, '..', 'nuevos_horarios_animalitos_completo.json');
      const jsonData = fs.readFileSync(dataPath, 'utf8');
      const numbers = JSON.parse(jsonData);
      
      console.log(`📊 Cargando ${numbers.length} números de Horarios de Animalitos...`);
      console.log(`📅 Período: ${numbers[0]?.date?.split('T')[0]} hasta ${numbers[numbers.length-1]?.date?.split('T')[0]}`);
      
      // Preparar statement para inserción
      const stmt = db.prepare(`INSERT OR IGNORE INTO numbers 
        (number, animal, roulette, date, time, sorteo) 
        VALUES (?, ?, ?, ?, ?, ?)`);
      
      let successCount = 0;
      let duplicateCount = 0;
      let errorCount = 0;
      
      console.log('\n🚀 Iniciando inserción de datos...\n');
      
      // Insertar datos
      numbers.forEach((numberData, index) => {
        try {
          const result = stmt.run(
            numberData.number,
            numberData.animal,
            numberData.roulette,
            numberData.date,
            numberData.time,
            numberData.sorteo
          );
          
          if (result.changes > 0) {
            successCount++;
            const date = numberData.date.split('T')[0];
            console.log(`✅ ${numberData.number} - ${numberData.animal} (${date} ${numberData.time})`);
          } else {
            duplicateCount++;
            console.log(`⚠️  Duplicado: ${numberData.number} - ${numberData.animal} (${numberData.date.split('T')[0]} ${numberData.time})`);
          }
          
          // Mostrar progreso cada 50 registros
          if ((index + 1) % 50 === 0) {
            console.log(`📊 Progreso: ${index + 1}/${numbers.length} (${Math.round((index + 1) / numbers.length * 100)}%)`);
          }
          
        } catch (error) {
          errorCount++;
          console.error(`❌ Error: ${error.message}`);
        }
      });
      
      stmt.finalize();
      
      console.log('\n📈 Resumen de inserción:');
      console.log(`✅ Exitosos: ${successCount}`);
      console.log(`⚠️  Duplicados: ${duplicateCount}`);
      console.log(`❌ Errores: ${errorCount}`);
      console.log(`📊 Total procesados: ${numbers.length}`);
      
      if (successCount > 0) {
        console.log('\n🎉 ¡Datos de horarios de animalitos insertados exitosamente!');
        console.log(`💾 Base de datos guardada en: ${dbPath}`);
      }
      
      db.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  });
}

// Función principal
async function main() {
  console.log('🚀 Inserción de Horarios de Animalitos (SQLite)');
  console.log('===============================================\n');
  
  try {
    await insertHorariosSQLite();
  } catch (error) {
    console.error('❌ Error general:', error.message);
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = { insertHorariosSQLite };
