# Scripts de Inserción de Horarios de Animalitos

Este directorio contiene scripts para insertar los datos de horarios de animalitos en la base de datos.

## 📁 Archivos Disponibles

### Scripts Principales
- `insert_horarios_config.js` - Script configurable (recomendado)
- `insert_horarios_animalitos.js` - Inserción vía API REST
- `insert_horarios_direct.js` - Inserción directa a MongoDB

### Scripts de Generación
- `generate_horarios.js` - Genera el JSON con los horarios
- `show_results_by_day.js` - Muestra los resultados ordenados por día

## 🚀 Uso Rápido

### Opción 1: Script Configurable (Recomendado)
```bash
npm run insert:horarios
```

### Opción 2: Scripts Específicos
```bash
# Usando API (requiere servidor ejecutándose)
npm run insert:horarios:api

# Inserción directa a MongoDB
npm run insert:horarios:direct
```

## ⚙️ Configuración

### Para usar el script configurable:
1. Edita `scripts/insert_horarios_config.js`
2. Cambia la variable `method` a:
   - `'api'` - Para usar la API REST
   - `'direct'` - Para conectar directamente a MongoDB

### Variables de entorno:
```bash
# Para método directo
MONGODB_URI=mongodb://localhost:27017/animalitos_db

# Para método API
# Asegúrate de que el servidor esté ejecutándose en http://localhost:3000
```

## 📋 Requisitos

### Para método API:
- Servidor Next.js ejecutándose (`npm run dev`)
- API endpoint `/api/numbers` funcionando

### Para método directo:
- MongoDB ejecutándose
- Variable `MONGODB_URI` configurada (opcional)

## 📊 Datos a Insertar

- **Archivo**: `nuevos_horarios_animalitos_completo.json`
- **Registros**: 252 números de horarios
- **Período**: 15 de septiembre - 5 de octubre, 2025
- **Horarios**: 08:00 - 19:00 (12 sorteos por día)
- **Días**: 21 días completos

## 🔧 Solución de Problemas

### Error de conexión API:
```bash
# Verificar que el servidor esté ejecutándose
npm run dev

# Verificar en otra terminal
curl http://localhost:3000/api/numbers/stats
```

### Error de conexión MongoDB:
```bash
# Verificar que MongoDB esté ejecutándose
mongosh

# Verificar la URI
echo $MONGODB_URI
```

### Datos duplicados:
- Los scripts manejan duplicados automáticamente
- Se muestran en el resumen como "Duplicados"

## 📈 Monitoreo

Los scripts muestran:
- ✅ Registros insertados exitosamente
- ⚠️ Registros duplicados (ya existían)
- ❌ Errores de inserción
- 📊 Resumen final con estadísticas

## 🎯 Ejemplo de Uso Completo

```bash
# 1. Generar los datos (si no existen)
node scripts/generate_horarios.js

# 2. Ver los resultados
node scripts/show_results_by_day.js

# 3. Insertar en la base de datos
npm run insert:horarios

# 4. Verificar en la aplicación web
# Abrir http://localhost:3001
```

## 📝 Notas Importantes

- Los datos se insertan en lotes para mejor rendimiento
- Se incluye manejo de errores y duplicados
- Los scripts son idempotentes (se pueden ejecutar múltiples veces)
- Se incluye pausa entre requests para no sobrecargar la API
