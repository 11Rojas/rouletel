const mongoose = require('mongoose');

async function checkMongoDB() {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ruleta-animalitos';
  
  console.log('🔍 Verificando conexión a MongoDB...');
  console.log(`📍 URI: ${MONGODB_URI}`);
  
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB conectado exitosamente');
    
    // Verificar si la base de datos tiene datos
    const Number = require('./../src/lib/models/Number');
    const count = await Number.countDocuments();
    console.log(`📊 Registros existentes: ${count}`);
    
    await mongoose.disconnect();
    console.log('🔌 Conexión cerrada');
    return true;
    
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    console.log('\n💡 Soluciones:');
    console.log('1. Instalar MongoDB: https://www.mongodb.com/try/download/community');
    console.log('2. Iniciar MongoDB: mongod');
    console.log('3. O usar MongoDB Atlas (cloud)');
    return false;
  }
}

if (require.main === module) {
  checkMongoDB();
}

module.exports = { checkMongoDB };
