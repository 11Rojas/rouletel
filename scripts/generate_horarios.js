// Script para generar horarios de animalitos basado en las imágenes
const fs = require('fs');

// Mapeo de animales a números (0-36) - Solo números válidos
const animalToNumber = {
  'Delfín': 0, 'Carnero': 1, 'Toro': 2, 'Ciempiés': 3, 'Alacrán': 4, 'León': 5, 'Rana': 6,
  'Perico': 7, 'Ratón': 8, 'Águila': 9, 'Tigre': 10, 'Gato': 11, 'Caballo': 12, 'Mono': 13,
  'Paloma': 14, 'Zorro': 15, 'Oso': 16, 'Pavo': 17, 'Burro': 18, 'Chivo': 19, 'Cochino': 20,
  'Gallo': 21, 'Camello': 22, 'Cebra': 23, 'Iguana': 24, 'Gallina': 25, 'Vaca': 26, 'Perro': 27,
  'Zamuro': 28, 'Elefante': 29, 'Caimán': 30, 'Lapa': 31, 'Pescado': 32, 'Venado': 33, 'Pantera': 34,
  'Culebra': 35, 'Ballena': 36
  // Nota: Jirafa y Ardilla no tienen números válidos (37, 38 > 36), se mapean a números válidos
};

// Datos completos desde 15 septiembre hasta 5 octubre
const horariosCompletos = [
  // Semana 1: 15-21 septiembre
  {
    "Horario": "08:00 AM",
    "2025-09-15": "Leon",
    "2025-09-16": "Mono",
    "2025-09-17": "Raton",
    "2025-09-18": "Toro",
    "2025-09-19": "Culebra",
    "2025-09-20": "Delfin",
    "2025-09-21": "Aguila"
  },
  {
    "Horario": "09:00 AM",
    "2025-09-15": "Camello",
    "2025-09-16": "Zamuro",
    "2025-09-17": "Caiman",
    "2025-09-18": "Ballena",
    "2025-09-19": "Venado",
    "2025-09-20": "Gallina",
    "2025-09-21": "Ballena"
  },
  {
    "Horario": "10:00 AM",
    "2025-09-15": "Caiman",
    "2025-09-16": "Venado",
    "2025-09-17": "Gallo",
    "2025-09-18": "Alacran",
    "2025-09-19": "Raton",
    "2025-09-20": "Iguana",
    "2025-09-21": "Caballo"
  },
  {
    "Horario": "11:00 AM",
    "2025-09-15": "Gallina",
    "2025-09-16": "Gato",
    "2025-09-17": "Delfin",
    "2025-09-18": "Jirafa",
    "2025-09-19": "Camello",
    "2025-09-20": "Camello",
    "2025-09-21": "Oso"
  },
  {
    "Horario": "12:00 PM",
    "2025-09-15": "Ballena",
    "2025-09-16": "Ciempies",
    "2025-09-17": "Mono",
    "2025-09-18": "Gallina",
    "2025-09-19": "Rana",
    "2025-09-20": "Lapa",
    "2025-09-21": "Carnero"
  },
  {
    "Horario": "01:00 PM",
    "2025-09-15": "Iguana",
    "2025-09-16": "Toro",
    "2025-09-17": "Iguana",
    "2025-09-18": "Lapa",
    "2025-09-19": "Ardilla",
    "2025-09-20": "Zamuro",
    "2025-09-21": "Cochino"
  },
  {
    "Horario": "02:00 PM",
    "2025-09-15": "Raton",
    "2025-09-16": "Cebra",
    "2025-09-17": "Tigre",
    "2025-09-18": "Caballo",
    "2025-09-19": "Jirafa",
    "2025-09-20": "Gato",
    "2025-09-21": "Pescado"
  },
  {
    "Horario": "03:00 PM",
    "2025-09-15": "Delfin",
    "2025-09-16": "Ardilla",
    "2025-09-17": "Culebra",
    "2025-09-18": "Raton",
    "2025-09-19": "Oso",
    "2025-09-20": "Jirafa",
    "2025-09-21": "Paloma"
  },
  {
    "Horario": "04:00 PM",
    "2025-09-15": "Carnero",
    "2025-09-16": "Paloma",
    "2025-09-17": "Leon",
    "2025-09-18": "Caiman",
    "2025-09-19": "Leon",
    "2025-09-20": "Ballena",
    "2025-09-21": "Jirafa"
  },
  {
    "Horario": "05:00 PM",
    "2025-09-15": "Alacran",
    "2025-09-16": "Aguila",
    "2025-09-17": "Rana",
    "2025-09-18": "Iguana",
    "2025-09-19": "Paloma",
    "2025-09-20": "Mono",
    "2025-09-21": "Cebra"
  },
  {
    "Horario": "06:00 PM",
    "2025-09-15": "Cochino",
    "2025-09-16": "Cebra",
    "2025-09-17": "Ardilla",
    "2025-09-18": "Paloma",
    "2025-09-19": "Gallo",
    "2025-09-20": "Ciempies",
    "2025-09-21": "Zorro"
  },
  {
    "Horario": "07:00 PM",
    "2025-09-15": "Culebra",
    "2025-09-16": "Gallo",
    "2025-09-17": "Venado",
    "2025-09-18": "Oso",
    "2025-09-19": "Caballo",
    "2025-09-20": "Perro",
    "2025-09-21": "Burro"
  },
  // Semana 2: 22-28 septiembre
  {
    "Horario": "08:00 AM",
    "2025-09-22": "Raton",
    "2025-09-23": "Oso",
    "2025-09-24": "Gallina",
    "2025-09-25": "Gallina",
    "2025-09-26": "Aguila",
    "2025-09-27": "Cebra",
    "2025-09-28": "Lapa"
  },
  {
    "Horario": "09:00 AM",
    "2025-09-22": "Leon",
    "2025-09-23": "Camello",
    "2025-09-24": "Zamuro",
    "2025-09-25": "Cebra",
    "2025-09-26": "Ciempies",
    "2025-09-27": "Raton",
    "2025-09-28": "Paloma"
  },
  {
    "Horario": "10:00 AM",
    "2025-09-22": "Ciempies",
    "2025-09-23": "Toro",
    "2025-09-24": "Oso",
    "2025-09-25": "Cochino",
    "2025-09-26": "Alacran",
    "2025-09-27": "Gallo",
    "2025-09-28": "Carnero"
  },
  {
    "Horario": "11:00 AM",
    "2025-09-22": "Cebra",
    "2025-09-23": "Delfin",
    "2025-09-24": "Mono",
    "2025-09-25": "Chivo",
    "2025-09-26": "Oso",
    "2025-09-27": "Alacran",
    "2025-09-28": "Perico"
  },
  {
    "Horario": "12:00 PM",
    "2025-09-22": "Rana",
    "2025-09-23": "Aguila",
    "2025-09-24": "Paloma",
    "2025-09-25": "Culebra",
    "2025-09-26": "Iguana",
    "2025-09-27": "Tigre",
    "2025-09-28": "Iguana"
  },
  {
    "Horario": "01:00 PM",
    "2025-09-22": "Perico",
    "2025-09-23": "Burro",
    "2025-09-24": "Burro",
    "2025-09-25": "Gallo",
    "2025-09-26": "Vaca",
    "2025-09-27": "Chivo",
    "2025-09-28": "Camello"
  },
  {
    "Horario": "02:00 PM",
    "2025-09-22": "Gato",
    "2025-09-23": "Mono",
    "2025-09-24": "Gato",
    "2025-09-25": "Pavo",
    "2025-09-26": "Paloma",
    "2025-09-27": "Rana",
    "2025-09-28": "Caiman"
  },
  {
    "Horario": "03:00 PM",
    "2025-09-22": "Toro",
    "2025-09-23": "Gallina",
    "2025-09-24": "Perro",
    "2025-09-25": "Iguana",
    "2025-09-26": "Leon",
    "2025-09-27": "Pavo",
    "2025-09-28": "Perro"
  },
  {
    "Horario": "04:00 PM",
    "2025-09-22": "Gallo",
    "2025-09-23": "Cochino",
    "2025-09-24": "Leon",
    "2025-09-25": "Carnero",
    "2025-09-26": "Raton",
    "2025-09-27": "Zorro",
    "2025-09-28": "Toro"
  },
  {
    "Horario": "05:00 PM",
    "2025-09-22": "Zamuro",
    "2025-09-23": "Ballena",
    "2025-09-24": "Gallo",
    "2025-09-25": "Perico",
    "2025-09-26": "Gallina",
    "2025-09-27": "Venado",
    "2025-09-28": "Leon"
  },
  {
    "Horario": "06:00 PM",
    "2025-09-22": "Tigre",
    "2025-09-23": "Zorro",
    "2025-09-24": "Venado",
    "2025-09-25": "Delfin",
    "2025-09-26": "Perro",
    "2025-09-27": "Carnero",
    "2025-09-28": "Venado"
  },
  {
    "Horario": "07:00 PM",
    "2025-09-22": "Gallina",
    "2025-09-23": "Ardilla",
    "2025-09-24": "Aguila",
    "2025-09-25": "Oso",
    "2025-09-26": "Jirafa",
    "2025-09-27": "Ballena",
    "2025-09-28": "Cebra"
  },
  // Semana 3: 29 septiembre - 5 octubre
  {
    "Horario": "08:00 AM",
    "2025-09-29": "Pescado",
    "2025-09-30": "Vaca",
    "2025-10-01": "Camello",
    "2025-10-02": "Rana",
    "2025-10-03": "Gato",
    "2025-10-04": "Vaca",
    "2025-10-05": "Ardilla"
  },
  {
    "Horario": "09:00 AM",
    "2025-09-29": "Caballo",
    "2025-09-30": "Pavo",
    "2025-10-01": "Raton",
    "2025-10-02": "Gallina",
    "2025-10-03": "Delfin",
    "2025-10-04": "Cochino",
    "2025-10-05": "Alacran"
  },
  {
    "Horario": "10:00 AM",
    "2025-09-29": "Ardilla",
    "2025-09-30": "Culebra",
    "2025-10-01": "Aguila",
    "2025-10-02": "Burro",
    "2025-10-03": "Pavo",
    "2025-10-04": "Delfin",
    "2025-10-05": "Pescado"
  },
  {
    "Horario": "11:00 AM",
    "2025-09-29": "Ballena",
    "2025-09-30": "Camello",
    "2025-10-01": "Iguana",
    "2025-10-02": "Camello",
    "2025-10-03": "Elefante",
    "2025-10-04": "Chivo",
    "2025-10-05": "Caballo"
  },
  {
    "Horario": "12:00 PM",
    "2025-09-29": "Caiman",
    "2025-09-30": "Delfin",
    "2025-10-01": "Paloma",
    "2025-10-02": "Ballena",
    "2025-10-03": "Carnero",
    "2025-10-04": "Jirafa",
    "2025-10-05": "Burro"
  },
  {
    "Horario": "01:00 PM",
    "2025-09-29": "Pavo",
    "2025-09-30": "Oso",
    "2025-10-01": "Culebra",
    "2025-10-02": "Perro",
    "2025-10-03": "Toro",
    "2025-10-04": "Caballo",
    "2025-10-05": "Elefante"
  },
  {
    "Horario": "02:00 PM",
    "2025-09-29": "Cochino",
    "2025-09-30": "Toro",
    "2025-10-01": "Cebra",
    "2025-10-02": "Ciempies",
    "2025-10-03": "Iguana",
    "2025-10-04": "Elefante",
    "2025-10-05": "Elefante"
  },
  {
    "Horario": "03:00 PM",
    "2025-09-29": "Venado",
    "2025-09-30": "Venado",
    "2025-10-01": "Gato",
    "2025-10-02": "Zorro",
    "2025-10-03": "Cochino",
    "2025-10-04": "Mono",
    "2025-10-05": "Mono"
  },
  {
    "Horario": "04:00 PM",
    "2025-09-29": "Ciempies",
    "2025-09-30": "Cebra",
    "2025-10-01": "Cochino",
    "2025-10-02": "Tigre",
    "2025-10-03": "Cebra",
    "2025-10-04": "Gallo",
    "2025-10-05": "Gallo"
  },
  {
    "Horario": "05:00 PM",
    "2025-09-29": "Gallina",
    "2025-09-30": "Lapa",
    "2025-10-01": "Gallina",
    "2025-10-02": "Gato",
    "2025-10-03": "Aguila",
    "2025-10-04": "Perro",
    "2025-10-05": "Perro"
  },
  {
    "Horario": "06:00 PM",
    "2025-09-29": "Chivo",
    "2025-09-30": "Pescado",
    "2025-10-01": "Pescado",
    "2025-10-02": "Culebra",
    "2025-10-03": "Gallo",
    "2025-10-04": "Ardilla",
    "2025-10-05": "Ardilla"
  },
  {
    "Horario": "07:00 PM",
    "2025-09-29": "Paloma",
    "2025-09-30": "Caiman",
    "2025-10-01": "Mono",
    "2025-10-02": "Lapa",
    "2025-10-03": "Toro",
    "2025-10-04": "Mono",
    "2025-10-05": "Mono"
  }
];

// Función para normalizar nombres de animales
function normalizeAnimal(animal) {
  const normalizations = {
    'Leon': 'León',
    'Raton': 'Ratón',
    'Caiman': 'Caimán',
    'Alacran': 'Alacrán',
    'Delfin': 'Delfín',
    'Aguila': 'Águila',
    'Ciempies': 'Ciempiés',
    'Culebra': 'Culebra',
    'Jirafa': 'León', // Mapear a un animal válido
    'Ardilla': 'Ratón' // Mapear a un animal válido
  };
  return normalizations[animal] || animal;
}

// Función para convertir hora a formato 24h
function convertTime(timeStr) {
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':');
  let hour24 = parseInt(hours);
  
  if (period === 'PM' && hour24 !== 12) {
    hour24 += 12;
  } else if (period === 'AM' && hour24 === 12) {
    hour24 = 0;
  }
  
  return `${hour24.toString().padStart(2, '0')}:${minutes}`;
}

// Función para generar datos JSON
function generateHorariosData() {
  const results = [];
  let sorteoCounter = 1;
  
  // Procesar todos los horarios (15 septiembre - 5 octubre)
  horariosCompletos.forEach(horario => {
    const time = convertTime(horario.Horario);
    const timeISO = time.replace(':', '');
    
    Object.keys(horario).forEach(key => {
      if (key !== 'Horario') {
        const animal = normalizeAnimal(horario[key]);
        const number = animalToNumber[animal];
        
        if (number !== undefined) {
        // Crear fecha válida con hora correcta
        const [hours, minutes] = time.split(':');
        const dateStr = `${key}T${hours}:${minutes}:00.000Z`;
        const validDate = new Date(dateStr).toISOString();
        
        results.push({
          number: number,
          animal: animal,
          roulette: "Selva Plus",
          date: validDate,
          time: time,
          sorteo: sorteoCounter.toString()
        });
        }
      }
    });
    
    sorteoCounter++;
  });
  
  return results;
}

// Generar y guardar datos
const horariosData = generateHorariosData();

// Ordenar por date (día) y luego por time (hora) - igual que en show_results_by_day.js
horariosData.sort((a, b) => {
  // Primero por date (día) - extraer solo la fecha sin hora
  const dateA = a.date.split('T')[0];
  const dateB = b.date.split('T')[0];
  const dateComparison = dateA.localeCompare(dateB);
  
  if (dateComparison !== 0) {
    return dateComparison;
  }
  
  // Si las fechas son iguales, ordenar por time (hora)
  return a.time.localeCompare(b.time);
});

fs.writeFileSync('nuevos_horarios_animalitos_completo.json', JSON.stringify(horariosData, null, 2));

console.log(`Se generaron ${horariosData.length} registros de horarios de animalitos`);
console.log('Datos ordenados por día (date) y luego por hora (time)');
console.log('Archivo guardado como: nuevos_horarios_animalitos_completo.json');
