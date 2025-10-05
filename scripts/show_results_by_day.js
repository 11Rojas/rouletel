// Script para mostrar los resultados ordenados por día y hora
const fs = require('fs');

// Leer el archivo JSON
const data = JSON.parse(fs.readFileSync('nuevos_horarios_animalitos_completo.json', 'utf8'));

// Agrupar por fecha
const resultsByDate = {};

data.forEach(item => {
  const date = item.date.split('T')[0]; // Obtener solo la fecha (YYYY-MM-DD)
  
  if (!resultsByDate[date]) {
    resultsByDate[date] = [];
  }
  
  resultsByDate[date].push({
    time: item.time,
    number: item.number,
    animal: item.animal
  });
});

// Ordenar fechas
const sortedDates = Object.keys(resultsByDate).sort();

console.log('=== RESULTADOS ORDENADOS POR DÍA Y HORA ===\n');

sortedDates.forEach(date => {
  // Convertir fecha a formato más legible
  const dateObj = new Date(date);
  const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'long' });
  const formattedDate = dateObj.toLocaleDateString('es-ES', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric' 
  });
  
  console.log(`📅 ${dayName} ${formattedDate} (${date})`);
  console.log('─'.repeat(50));
  
  // Ordenar por hora dentro del día
  const dayResults = resultsByDate[date].sort((a, b) => a.time.localeCompare(b.time));
  
  dayResults.forEach(result => {
    console.log(`🕐 ${result.time} → Número ${result.number} (${result.animal})`);
  });
  
  console.log(''); // Línea en blanco entre días
});

console.log(`\n📊 Total de registros: ${data.length}`);
console.log(`📅 Total de días: ${sortedDates.length}`);
