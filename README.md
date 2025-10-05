# Bot de Apuestas Animalitos - Next.js

Aplicación de análisis profesional de resultados y tendencias de lotería de animalitos, migrada a Next.js.

## Características

- 🎰 **Ruleta Visual**: Visualización interactiva de la ruleta americana con análisis de frecuencia
- 📊 **Análisis de Patrones**: Detección automática de patrones en los resultados históricos
- 🔍 **Predicciones**: Sistema de predicciones basado en patrones fijos y análisis estadístico
- 🚫 **Números Jaula**: Identificación de números que no han salido en 72+ jugadas
- 📅 **Gestión de Datos**: Inserción masiva de datos del calendario
- 🗄️ **Base de Datos**: Almacenamiento en MongoDB con Mongoose

## Tecnologías

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Base de Datos**: MongoDB con Mongoose
- **Scraping**: Cheerio para extracción de datos web
- **Iconos**: Lucide React

## Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd animalitos-nextjs
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env.local
   ```
   
   Editar `.env.local`:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/animalitos
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   ```

4. **Iniciar MongoDB**
   ```bash
   # Con Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   
   # O instalar MongoDB localmente
   ```

5. **Ejecutar la aplicación**
   ```bash
   npm run dev
   ```

6. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## Estructura del Proyecto

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── patterns/      # Endpoints de patrones
│   │   ├── draws/         # Endpoints de sorteos
│   │   ├── calendar/      # Endpoints de calendario
│   │   ├── stats/         # Estadísticas
│   │   └── scrape/        # Scraping de datos
│   ├── globals.css        # Estilos globales
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Página principal
├── components/            # Componentes React
│   ├── RouletteWheel.tsx  # Ruleta visual
│   ├── FrequencyAnalysis.tsx
│   ├── PatternAnalysis.tsx
│   ├── PatternMining.tsx
│   └── ...
├── lib/                   # Utilidades
│   └── mongodb.ts         # Conexión a MongoDB
└── utils/                 # Funciones auxiliares
    ├── animalMapping.ts   # Mapeo de animales
    ├── patternDatabase.ts # Tipos de patrones
    └── scraper.ts         # Scraping frontend
```

## API Endpoints

### Patrones
- `GET /api/patterns` - Obtener todos los patrones
- `POST /api/patterns` - Crear/actualizar patrones
- `GET /api/patterns/stats` - Estadísticas de patrones
- `GET /api/patterns/jaula` - Números jaula
- `GET /api/patterns/predictions` - Predicciones
- `GET /api/patterns/extract` - Extraer patrones del historial

### Sorteos
- `GET /api/draws/all` - Todos los sorteos
- `GET /api/draws/number19` - Búsqueda específica del número 19

### Calendario
- `POST /api/calendar/insert` - Inserción masiva de datos

### Utilidades
- `GET /api/stats` - Estadísticas generales
- `GET /api/scrape` - Scraping de datos web

## Funcionalidades Principales

### 1. Ruleta Visual
- Visualización de la ruleta americana
- Coloreado por frecuencia o grupos
- Análisis de últimos 12 sorteos
- Información detallada de cada número

### 2. Análisis de Patrones
- Detección automática de patrones consecutivos, alternantes, agrupados y mixtos
- Análisis de confianza basado en frecuencia
- Extracción de patrones del historial completo

### 3. Predicciones
- Sistema de predicciones basado en patrones fijos
- Análisis de números jaula (no salen en 72+ jugadas)
- Predicciones por confianza y frecuencia

### 4. Gestión de Datos
- Inserción masiva de datos del calendario
- Scraping automático desde Selva Plus
- Diagnóstico de base de datos
- Búsqueda específica de números

## Scripts Disponibles

```bash
npm run dev      # Desarrollo
npm run build    # Construcción
npm run start    # Producción
npm run lint     # Linting
npm run scrape   # Scraping manual
```

## Migración desde Vite

Este proyecto fue migrado desde Vite + Express.js a Next.js:

### Cambios Principales:
- ✅ **Frontend**: Vite → Next.js App Router
- ✅ **Backend**: Express.js → Next.js API Routes
- ✅ **Configuración**: Vite config → Next.js config
- ✅ **Rutas**: Express routes → API routes
- ✅ **Componentes**: Migrados a Next.js
- ✅ **Base de datos**: Mantenida MongoDB + Mongoose
- ✅ **Estilos**: Mantenido Tailwind CSS

### Beneficios de la Migración:
- 🚀 **Mejor rendimiento** con Next.js
- 🔧 **Desarrollo simplificado** con un solo framework
- 📦 **Deployment más fácil** con Vercel
- 🛠️ **API Routes integradas** sin servidor separado
- ⚡ **Optimizaciones automáticas** de Next.js

## Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.
