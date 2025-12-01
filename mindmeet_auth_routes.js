/*
===============================================
MINDMEET - RUTAS DE AUTENTICACIÓN
Define las rutas para registro, login y gestión de usuarios
===============================================
*/

// ====== IMPORTACIÓN DE DEPENDENCIAS ======
const express = require('express');
const router = express.Router(); // Router de Express para crear rutas modulares
const User = require('../models/User'); // Modelo de Usuario
const jwt = require('jsonwebtoken'); // Para generar tokens JWT

// ====== CLAVE SECRETA PARA JWT ======
// En producción, esto debe estar en variables de entorno (.env)
const JWT_SECRET = process.env.JWT_SECRET || 'mindmeet_secret_key_2025';

// ====== FUNCIÓN AUXILIAR: GENERAR TOKEN JWT ======
/**
 * Genera un token JWT para el usuario autenticado
 * @param {Object} usuario - Datos del usuario
 * @returns {String} Token JWT
 */
const generarToken = (usuario) => {
  // Payload: información que se incluirá en el token
  const payload = {
    id: usuario._id,
    email: usuario.email,
    nombre: usuario.nombre,
    rol: usuario.rol
  };

  // Firmar y generar el token
  // expiresIn: tiempo de expiración del token
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d' // Token válido por 7 días
  });
};

// ====== FUNCIÓN AUXILIAR: VALIDAR EMAIL ======
/**
 * Valida el formato de un email
 * @param {String} email - Email a validar
 * @returns {Boolean} True si es válido, false si no
 */
const validarEmail = (email) => {
  const regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return regex.test(email);
};

// ====== RUTA: REGISTRO DE USUARIO ======
/**
 * POST /api/auth/register
 * Registra un nuevo usuario en el sistema
 * Body: { nombre, email, password }
 */
router.post('/register', async (req, res) => {
  console.log('\n📝 Solicitud de registro recibida');
  
  try {
    // ====== PASO 1: EXTRAER DATOS DEL BODY ======
    const { nombre, email, password, confirmPassword } = req.body;
    
    console.log('- Email:', email);
    console.log('- Nombre:', nombre);

    // ====== PASO 2: VALIDACIONES ======
    // Validar que todos los campos estén presentes
    if (!nombre || !email || !password) {
      console.log('✗ Faltan campos obligatorios');
      return res.status(400).json({
        success: false,
        mensaje: 'Todos los campos son obligatorios',
        campos_faltantes: {
          nombre: !nombre,
          email: !email,
          password: !password
        }
      });
    }

    // Validar formato del email
    if (!validarEmail(email)) {
      console.log('✗ Email con formato inválido');
      return res.status(400).json({
        success: false,
        mensaje: 'El formato del email no es válido'
      });
    }

    // Validar longitud del nombre
    if (nombre.trim().length < 2) {
      console.log('✗ Nombre muy corto');
      return res.status(400).json({
        success: false,
        mensaje: 'El nombre debe tener al menos 2 caracteres'
      });
    }

    // Validar longitud de la contraseña
    if (password.length < 8) {
      console.log('✗ Contraseña muy corta');
      return res.status(400).json({
        success: false,
        mensaje: 'La contraseña debe tener al menos 8 caracteres'
      });
    }

    // Validar confirmación de contraseña (opcional pero recomendado)
    if (confirmPassword && password !== confirmPassword) {
      console.log('✗ Las contraseñas no coinciden');
      return res.status(400).json({
        success: false,
        mensaje: 'Las contraseñas no coinciden'
      });
    }

    // ====== PASO 3: VERIFICAR SI EL EMAIL YA EXISTE ======
    // Buscar en la base de datos si ya existe un usuario con ese email
    const usuarioExistente = await User.findOne({ email: email.toLowerCase() });
    
    if (usuarioExistente) {
      console.log('✗ Email ya registrado');
      return res.status(409).json({
        success: false,
        mensaje: 'Este email ya está registrado',
        sugerencia: 'Intenta iniciar sesión o usa otro email'
      });
    }

    // ====== PASO 4: CREAR NUEVO USUARIO ======
    // La contraseña se encriptará automáticamente por el middleware del modelo
    const nuevoUsuario = new User({
      nombre: nombre.trim(),
      email: email.toLowerCase().trim(),
      password: password
    });

    // Guardar el usuario en la base de datos
    await nuevoUsuario.save();
    console.log('✓ Usuario creado exitosamente');

    // ====== PASO 5: GENERAR TOKEN JWT ======
    const token = generarToken(nuevoUsuario);

    // ====== PASO 6: ENVIAR RESPUESTA EXITOSA ======
    res.status(201).json({
      success: true,
      mensaje: '¡Cuenta creada exitosamente!',
      usuario: nuevoUsuario.obtenerDatosPublicos(),
      token: token,
      tipoToken: 'Bearer'
    });

  } catch (error) {
    // ====== MANEJO DE ERRORES ======
    console.error('✗ Error en registro:', error);
    
    // Errores de validación de Mongoose
    if (error.name === 'ValidationError') {
      const mensajes = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        mensaje: 'Error de validación',
        errores: mensajes
      });
    }

    // Error genérico
    res.status(500).json({
      success: false,
      mensaje: 'Error al crear la cuenta',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ====== RUTA: INICIO DE SESIÓN ======
/**
 * POST /api/auth/login
 * Autentica a un usuario existente
 * Body: { email, password }
 */
router.post('/login', async (req, res) => {
  console.log('\n🔐 Solicitud de inicio de sesión recibida');
  
  try {
    // ====== PASO 1: EXTRAER CREDENCIALES ======
    const { email, password } = req.body;
    
    console.log('- Email:', email);

    // ====== PASO 2: VALIDAR CAMPOS OBLIGATORIOS ======
    if (!email || !password) {
      console.log('✗ Credenciales incompletas');
      return res.status(400).json({
        success: false,
        mensaje: 'Email y contraseña son obligatorios'
      });
    }

    // ====== PASO 3: BUSCAR USUARIO EN LA BASE DE DATOS ======
    // .select('+password') incluye el campo password que está oculto por defecto
    const usuario = await User.findOne({ 
      email: email.toLowerCase() 
    }).select('+password');

    // Verificar si el usuario existe
    if (!usuario) {
      console.log('✗ Usuario no encontrado');
      return res.status(401).json({
        success: false,
        mensaje: 'Error en la autenticación',
        detalle: 'Email o contraseña incorrectos'
      });
    }

    // ====== PASO 4: VERIFICAR SI LA CUENTA ESTÁ ACTIVA ======
    if (!usuario.activo) {
      console.log('✗ Cuenta inactiva');
      return res.status(403).json({
        success: false,
        mensaje: 'Cuenta inactiva',
        detalle: 'Por favor contacta al administrador'
      });
    }

    // ====== PASO 5: VERIFICAR CONTRASEÑA ======
    // Usar el método del modelo para comparar contraseñas
    const passwordCorrecta = await usuario.compararPassword(password);

    if (!passwordCorrecta) {
      console.log('✗ Contraseña incorrecta');
      return res.status(401).json({
        success: false,
        mensaje: 'Error en la autenticación',
        detalle: 'Email o contraseña incorrectos'
      });
    }

    // ====== PASO 6: ACTUALIZAR ÚLTIMO ACCESO ======
    usuario.ultimoAcceso = new Date();
    await usuario.save();

    console.log('✓ Autenticación exitosa');

    // ====== PASO 7: GENERAR TOKEN JWT ======
    const token = generarToken(usuario);

    // ====== PASO 8: ENVIAR RESPUESTA EXITOSA ======
    res.status(200).json({
      success: true,
      mensaje: '¡Bienvenido de vuelta!',
      usuario: usuario.obtenerDatosPublicos(),
      token: token,
      tipoToken: 'Bearer',
      ultimoAcceso: usuario.ultimoAcceso
    });

  } catch (error) {
    // ====== MANEJO DE ERRORES ======
    console.error('✗ Error en login:', error);
    
    res.status(500).json({
      success: false,
      mensaje: 'Error al iniciar sesión',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ====== RUTA: VERIFICAR ESTADO DE LA API ======
/**
 * GET /api/auth/status
 * Verifica que la API está funcionando
 */
router.get('/status', async (req, res) => {
  try {
    // Contar usuarios en la base de datos
    const totalUsuarios = await User.countDocuments();
    
    res.status(200).json({
      success: true,
      mensaje: 'API de autenticación funcionando correctamente',
      estadisticas: {
        totalUsuarios: totalUsuarios,
        baseDatos: 'Conectada',
        timestamp: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      mensaje: 'Error al verificar estado',
      error: error.message
    });
  }
});

// ====== RUTA: OBTENER PERFIL DE USUARIO (PROTEGIDA) ======
/**
 * GET /api/auth/perfil
 * Obtiene el perfil del usuario autenticado
 * Requiere token JWT en el header Authorization
 */
router.get('/perfil', verificarToken, async (req, res) => {
  try {
    // El usuario ya está disponible en req.usuario (agregado por el middleware)
    const usuario = await User.findById(req.usuario.id);

    if (!usuario) {
      return res.status(404).json({
        success: false,
        mensaje: 'Usuario no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      usuario: usuario.obtenerDatosPublicos()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      mensaje: 'Error al obtener perfil',
      error: error.message
    });
  }
});

// ====== MIDDLEWARE: VERIFICAR TOKEN JWT ======
/**
 * Middleware para proteger rutas que requieren autenticación
 * Verifica que el token JWT sea válido
 */
function verificarToken(req, res, next) {
  // Obtener el token del header Authorization
  const bearerHeader = req.headers['authorization'];

  if (!bearerHeader) {
    return res.status(401).json({
      success: false,
      mensaje: 'Token no proporcionado',
      detalle: 'Debes iniciar sesión para acceder a este recurso'
    });
  }

  try {
    // El formato es: "Bearer TOKEN"
    // Separamos y obtenemos solo el token
    const bearer = bearerHeader.split(' ');
    const token = bearer[1];

    // Verificar y decodificar el token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Agregar los datos del usuario al request
    req.usuario = decoded;
    
    // Continuar con la siguiente función
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      mensaje: 'Token inválido o expirado',
      detalle: 'Por favor inicia sesión nuevamente'
    });
  }
}

// ====== EXPORTAR EL ROUTER ======
module.exports = router;