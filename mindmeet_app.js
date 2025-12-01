/*
===============================================
MINDMEET - API REST
Servidor principal con configuración de Express y MongoDB
===============================================
*/

// ====== IMPORTACIÓN DE LIBRERÍAS NECESARIAS ======
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

// ====== CREACIÓN DE LA APLICACIÓN EXPRESS ======
const app = express();

// ====== CONFIGURACIÓN DEL PUERTO ======
// Se utiliza el puerto 10000 según el ejemplo del documento SENA
const PORT = process.env.PORT || 10000;

// ====== MIDDLEWARES ======
// CORS: Permite peticiones desde diferentes orígenes (frontend)
app.use(cors());

// Body Parser: Convierte (parsea) las peticiones a formato JSON
// Esto es necesario para procesar datos enviados por el método POST
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ====== CONEXIÓN A LA BASE DE DATOS MONGODB ======
// Cadena de conexión a MongoDB Atlas (reemplazar con tus credenciales)
// Formato: mongodb+srv://<usuario>:<contraseña>@cluster.mongodb.net/<nombre_db>
const MONGODB_URI = process.env.MONGODB_URI || 
  'mongodb+srv://usuario:contraseña@cluster0.mongodb.net/mindmeet?retryWrites=true&w=majority';

// Opciones de conexión recomendadas
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
};

// Establecer la conexión con mongoose
mongoose.connect(MONGODB_URI, mongooseOptions)
  .then(() => {
    console.log('✓ Conexión exitosa a MongoDB Atlas');
    console.log('✓ Base de datos: mindmeet');
  })
  .catch((error) => {
    console.error('✗ Error al conectar con MongoDB:', error.message);
    process.exit(1); // Termina el proceso si no hay conexión
  });

// ====== IMPORTACIÓN DE RUTAS ======
// Importamos las rutas de autenticación que crearemos en auth.routes.js
const authRoutes = require('./routes/auth.routes');

// ====== CONFIGURACIÓN DE RUTAS ======
// Ruta por defecto de prueba (raíz del servidor)
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a MindMeet API REST',
    version: '1.0.0',
    endpoints: {
      registro: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      estado: 'GET /api/auth/status'
    }
  });
});

// Rutas de autenticación
// Todas las rutas de auth estarán disponibles en /api/auth/*
app.use('/api/auth', authRoutes);

// ====== MANEJO DE RUTAS NO ENCONTRADAS ======
app.use((req, res) => {
  res.status(404).json({
    success: false,
    mensaje: 'Endpoint no encontrado',
    ruta: req.originalUrl
  });
});

// ====== MANEJO DE ERRORES GLOBAL ======
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    success: false,
    mensaje: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ====== INICIAR EL SERVIDOR ======
app.listen(PORT, () => {
  console.log('===============================================');
  console.log('  MINDMEET API REST - SERVIDOR ACTIVO');
  console.log('===============================================');
  console.log(`✓ Servidor escuchando en puerto: ${PORT}`);
  console.log(`✓ URL: http://localhost:${PORT}`);
  console.log(`✓ Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log('===============================================');
});

// ====== MANEJO DE CIERRE GRACEFUL ======
// Cierra la conexión de MongoDB cuando el servidor se detiene
process.on('SIGINT', async () => {
  console.log('\n⚠ Cerrando servidor...');
  await mongoose.connection.close();
  console.log('✓ Conexión a MongoDB cerrada');
  process.exit(0);
});