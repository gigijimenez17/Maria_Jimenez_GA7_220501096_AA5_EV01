/*
===============================================
MINDMEET - CONFIGURACIÓN CENTRALIZADA
Centraliza todas las configuraciones de la aplicación
===============================================
*/

// ====== CONFIGURACIÓN DEL SERVIDOR ======
const config = {
  // Puerto del servidor
  port: process.env.PORT || 10000,
  
  // Ambiente de ejecución
  env: process.env.NODE_ENV || 'development',
  
  // URL base del API
  apiUrl: process.env.API_URL || 'http://localhost:10000',
  
  // Configuración de MongoDB
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb+srv://usuario:password@cluster.mongodb.net/mindmeet',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  
  // Configuración de JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'mindmeet_secret_key_2025',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  
  // Configuración de CORS
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  },
  
  // Límites de rate limiting (protección contra ataques)
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100 // máximo 100 peticiones por ventana
  },
  
  // Configuración de bcrypt
  bcrypt: {
    saltRounds: 10
  },
  
  // Mensajes de la aplicación
  messages: {
    registro: {
      exito: '¡Cuenta creada exitosamente!',
      error: 'Error al crear la cuenta',
      emailDuplicado: 'Este email ya está registrado',
      camposFaltantes: 'Todos los campos son obligatorios'
    },
    login: {
      exito: '¡Bienvenido de vuelta!',
      error: 'Error en la autenticación',
      credencialesIncorrectas: 'Email o contraseña incorrectos',
      cuentaInactiva: 'Cuenta inactiva'
    }
  }
};

module.exports = config;