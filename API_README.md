# API de Ruleta Animalitos

Esta API proporciona endpoints para gestionar y analizar los números de la ruleta de animalitos.

## Estructura del Proyecto

```
src/
├── lib/
│   ├── database/
│   │   └── connection.ts          # Conexión a MongoDB
│   ├── models/
│   │   └── Number.ts              # Modelo de Mongoose
│   ├── utils/
│   │   └── analysis.ts            # Utilidades de análisis
│   └── hooks/
│       └── useNumbers.ts          # Hooks de React para la API
├── app/
│   └── api/
│       └── numbers/
│           ├── route.ts           # CRUD de números
│           └── stats/
│               └── route.ts       # Estadísticas
```

## Endpoints

### 1. CRUD de Números (`/api/numbers`)

#### GET - Obtener números
```http
GET /api/numbers?roulette=Selva Plus&limit=50&offset=0
```

**Parámetros:**
- `roulette` (opcional): Filtro por ruleta
- `limit` (opcional): Límite de resultados (default: 50)
- `offset` (opcional): Offset para paginación (default: 0)

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "number": 15,
      "animal": "Caballo",
      "roulette": "Selva Plus",
      "date": "2024-01-15T10:00:00.000Z",
      "time": "10:00",
      "sorteo": "Sorteo 1"
    }
  ],
  "pagination": {
    "total": 100,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

#### POST - Crear número
```http
POST /api/numbers
Content-Type: application/json

{
  "number": 15,
  "animal": "Caballo",
  "roulette": "Selva Plus",
  "date": "2024-01-15T10:00:00.000Z",
  "time": "10:00",
  "sorteo": "Sorteo 1"
}
```

#### PUT - Actualizar número
```http
PUT /api/numbers
Content-Type: application/json

{
  "id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "number": 15,
  "animal": "Caballo",
  "roulette": "Selva Plus",
  "date": "2024-01-15T10:00:00.000Z",
  "time": "10:00",
  "sorteo": "Sorteo 1"
}
```

#### DELETE - Eliminar número
```http
DELETE /api/numbers?id=64f1a2b3c4d5e6f7g8h9i0j1
```

### 2. Estadísticas (`/api/numbers/stats`)

#### GET - Obtener estadísticas
```http
GET /api/numbers/stats?roulette=Selva Plus&days=14
```

**Parámetros:**
- `roulette` (opcional): Filtro por ruleta
- `days` (opcional): Días a analizar (default: 14)

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "totalNumbers": 100,
    "uniqueNumbers": 37,
    "frequencyByNumber": {
      "15": 5,
      "23": 3,
      "0": 2
    },
    "frequencyByAnimal": {
      "Caballo": 5,
      "Zorro": 3,
      "Delfín": 2
    },
    "frequencyByRoulette": {
      "Selva Plus": 100
    },
    "lastAppearance": {
      "15": 1,
      "23": 3,
      "0": 7
    },
    "hotNumbers": [
      {
        "number": 15,
        "daysSince": 1,
        "frequency": 5
      }
    ],
    "coldNumbers": [
      {
        "number": 0,
        "daysSince": 7,
        "frequency": 2
      }
    ],
    "recentNumbers": [...],
    "topNumbers": [...]
  },
  "period": "14 días",
  "roulette": "Selva Plus"
}
```

## Configuración

### Variables de Entorno

Crea un archivo `.env.local` con:

```env
MONGODB_URI=mongodb://localhost:27017/ruleta-animalitos
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NODE_ENV=development
```

### Instalación de Dependencias

```bash
npm install mongoose
```

## Uso en el Frontend

### Hook personalizado

```typescript
import { useNumbers, useStats } from '@/lib/hooks/useNumbers';

function MyComponent() {
  const { numbers, loading, error } = useNumbers('Selva Plus', 50);
  const { stats, loading: statsLoading } = useStats('Selva Plus', 14);
  
  if (loading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      <h2>Números ({numbers.length})</h2>
      {numbers.map(num => (
        <div key={num._id}>
          {num.number} - {num.animal} - {num.roulette}
        </div>
      ))}
    </div>
  );
}
```

### Funciones directas

```typescript
import { createNumber, updateNumber, deleteNumber } from '@/lib/hooks/useNumbers';

// Crear número
const result = await createNumber({
  number: 15,
  animal: 'Caballo',
  roulette: 'Selva Plus',
  date: new Date().toISOString(),
  time: '10:00',
  sorteo: 'Sorteo 1'
});

// Actualizar número
const updateResult = await updateNumber('id', {
  number: 16,
  animal: 'Mono'
});

// Eliminar número
const deleteResult = await deleteNumber('id');
```

## Esquema de Base de Datos

### Colección: numbers

```javascript
{
  _id: ObjectId,
  number: Number,        // 0-36
  animal: String,        // Nombre del animal
  roulette: String,      // Nombre de la ruleta
  date: Date,           // Fecha del sorteo
  time: String,        // Hora del sorteo (HH:MM)
  sorteo: String,      // Identificador del sorteo
  createdAt: Date,     // Timestamp de creación
  updatedAt: Date      // Timestamp de actualización
}
```

### Índices

- `{ roulette: 1, date: -1 }`
- `{ number: 1, date: -1 }`
- `{ date: -1, time: -1 }`
- `{ roulette: 1, number: 1 }`

## Validaciones

- **number**: 0-36
- **animal**: Debe coincidir con el número
- **roulette**: Enum de ruletas válidas
- **date**: Fecha válida
- **time**: Formato HH:MM
- **sorteo**: String no vacío

## Ruletas Válidas

- Selva Plus
- Lotto Activo
- Lotto Rey
- Lotto Int
- Triple Zulia
