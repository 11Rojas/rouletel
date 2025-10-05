# Configuración de la API

## 1. Instalar Dependencias

```bash
npm install mongoose
```

## 2. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
MONGODB_URI=mongodb://localhost:27017/ruleta-animalitos
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NODE_ENV=development
```

## 3. Instalar MongoDB

### Opción A: MongoDB Local
```bash
# Windows (usando Chocolatey)
choco install mongodb

# O descargar desde: https://www.mongodb.com/try/download/community
```

### Opción B: MongoDB Atlas (Recomendado)
1. Ve a https://www.mongodb.com/atlas
2. Crea una cuenta gratuita
3. Crea un cluster
4. Obtén la cadena de conexión
5. Actualiza `MONGODB_URI` en `.env.local`

## 4. Insertar Datos de Prueba

### Opción A: Usando el script de Node.js
```bash
# Asegúrate de que MongoDB esté ejecutándose
node scripts/insert_simple.js
```

### Opción B: Usando la API directamente
```bash
# Inicia el servidor de desarrollo
npm run dev

# En otra terminal, ejecuta:
node scripts/insert_data.js
```

## 5. Verificar que Funciona

1. Inicia el servidor: `npm run dev`
2. Ve a http://localhost:3000
3. Selecciona la pestaña "Análisis"
4. Deberías ver los datos cargándose desde la API

## 6. Endpoints de la API

- `GET /api/numbers` - Obtener números
- `POST /api/numbers` - Crear número
- `GET /api/numbers/stats` - Estadísticas
- `PUT /api/numbers` - Actualizar número
- `DELETE /api/numbers` - Eliminar número

## 7. Estructura de Datos

```json
{
  "number": 15,
  "animal": "Caballo",
  "roulette": "Selva Plus",
  "date": "2025-09-15T10:00:00.000Z",
  "time": "10:00",
  "sorteo": "Sorteo 1"
}
```

## 8. Solución de Problemas

### Error de Conexión a MongoDB
- Verifica que MongoDB esté ejecutándose
- Revisa la cadena de conexión en `.env.local`
- Para MongoDB local: `mongodb://localhost:27017/ruleta-animalitos`

### Error 404 en la API
- Asegúrate de que el servidor esté ejecutándose en el puerto 3000
- Verifica que las rutas de la API estén correctas

### No se muestran datos
- Verifica que hay datos en la base de datos
- Revisa la consola del navegador para errores
- Asegúrate de que la ruleta seleccionada tenga datos
