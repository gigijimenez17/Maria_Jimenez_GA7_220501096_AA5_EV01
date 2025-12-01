/*
===============================================
MINDMEET - MIDDLEWARE DE AUTENTICACIÓN
Protege rutas que requieren autenticación
===============================================
*/

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ====== CLAVE SECRETA PARA JWT ======
const JWT_SECRET = process.env.JWT_SECRET || 'mindmeet_secret_key_2025';

/**
 * Middleware para verificar token JWT
 * Se usa en rutas protegidas que requieren autenticación
 */
const verificarToken = async (req, res, next) => {
  try {
    // ====== PASO 1: OBTENER TOKEN DEL HEADER ======
    const bearerHeader = req.headers['authorization'];

    // Verificar que el header exista
    if (!bearerHeader) {
      return res.status(401).json({
        success: false,
        mensaje: 'Token no proporcionado',
        detalle: 'Debes iniciar sesión para acceder a este recurso',
        codigo: 'NO_TOKEN'
      });
    }

    // ====== PASO 2: EXTRAER TOKEN ======
    // El formato esperado es: "Bearer TOKEN"
    const bearer = bearerHeader.split(' ');
    
    if (bearer.length !== 2 || bearer[0] !== 'Bearer') {
      return res.status(401).json({
        success: false,
        mensaje: 'Formato de token inválido',
        detalle: 'El formato debe ser: Bearer [token]',
        codigo: 'INVALID_FORMAT'
      });
    }

    const token = bearer[1];

    // ====== PASO 3: VERIFICAR Y DECODIFICAR TOKEN ======
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // ====== PASO 4: VERIFICAR QUE EL USUARIO EXISTA ======
      const usuario = await User.findById(decoded.id);

      if (!usuario) {
        return res.status(404).json({
          success: false,
          mensaje: 'Usuario no encontrado',
          detalle: 'El usuario asociado al token no existe',
          codigo: 'USER_NOT_FOUND'
        });
      }

      // ====== PASO 5: VERIFICAR QUE LA CUENTA ESTÉ ACTIVA ======
      if (!usuario.activo) {
        return res.status(403).json({
          success: false,
          mensaje: 'Cuenta inactiva',
          detalle: 'Tu cuenta ha sido desactivada. Contacta al administrador',
          codigo: 'ACCOUNT_INACTIVE'
        });
      }

      // ====== PASO 6: AGREGAR USUARIO AL REQUEST ======
      // Esto permite que las siguientes funciones accedan a los datos del usuario
      req.usuario = decoded;
      req.usuarioCompleto = usuario;

      console.log(`✓ Usuario autenticado: ${usuario.email}`);

      // Continuar con la siguiente función
      next();

    } catch (jwtError) {
      // ====== MANEJO DE ERRORES DE JWT ======
      
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          mensaje: 'Token expirado',
          detalle: 'Tu sesión ha expirado. Por favor inicia sesión nuevamente',
          codigo: 'TOKEN_EXPIRED',
          expiredAt: jwtError.expiredAt
        });
      }

      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(403).json({
          success: false,
          mensaje: 'Token inválido',
          detalle: 'El token proporcionado no es válido',
          codigo: 'INVALID_TOKEN'
        });
      }

      throw jwtError; // Re-lanzar otros errores
    }

  } catch (error) {
    // ====== MANEJO DE ERRORES GENERALES ======
    console.error('✗ Error en middleware de autenticación:', error);
    
    return res.status(500).json({
      success: false,
      mensaje: 'Error al verificar autenticación',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      codigo: 'AUTH_ERROR'
    });
  }
};

/**
 * Middleware para verificar roles específicos
 * Se usa después de verificarToken para validar permisos
 * @param  {...string} rolesPermitidos - Roles que pueden acceder
 */
const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    // Verificar que el usuario exista en el request (viene de verificarToken)
    if (!req.usuario) {
      return res.status(401).json({
        success: false,
        mensaje: 'No autenticado',
        detalle: 'Debes estar autenticado para acceder',
        codigo: 'NOT_AUTHENTICATED'
      });
    }

    // Verificar que el rol del usuario esté en los roles permitidos
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      console.log(`✗ Acceso denegado: Usuario ${req.usuario.email} con rol ${req.usuario.rol}`);
      
      return res.status(403).json({
        success: false,
        mensaje: 'Acceso denegado',
        detalle: 'No tienes permisos para acceder a este recurso',
        codigo: 'INSUFFICIENT_PERMISSIONS',
        rolRequerido: rolesPermitidos,
        rolActual: req.usuario.rol
      });
    }

    console.log(`✓ Rol verificado: ${req.usuario.rol}`);
    next();
  };
};

/**
 * Middleware opcional: Intenta autenticar pero no falla si no hay token
 * Útil para rutas que funcionan diferente con/sin autenticación
 */
const autenticacionOpcional = async (req, res, next) => {
  const bearerHeader = req.headers['authorization'];

  if (!bearerHeader) {
    // No hay token, continuar sin autenticar
    return next();
  }

  try {
    const bearer = bearerHeader.split(' ');
    const token = bearer[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Agregar usuario al request si el token es válido
    req.usuario = decoded;
    const usuario = await User.findById(decoded.id);
    req.usuarioCompleto = usuario;
    
    console.log(`✓ Usuario autenticado opcionalmente: ${usuario?.email}`);
  } catch (error) {
    // Si hay error, simplemente continuar sin autenticar
    console.log('Token inválido o expirado en autenticación opcional');
  }

  next();
};

/**
 * Middleware de rate limiting por usuario autenticado
 * Limita la cantidad de peticiones que puede hacer un usuario
 */
const rateLimitPorUsuario = (maxPeticiones = 100, ventanaMs = 15 * 60 * 1000) => {
  const peticionesPorUsuario = new Map();

  return (req, res, next) => {
    if (!req.usuario) {
      return next(); // Si no hay usuario, no aplicar rate limit
    }

    const usuarioId = req.usuario.id;
    const ahora = Date.now();
    
    // Obtener historial de peticiones del usuario
    let historial = peticionesPorUsuario.get(usuarioId) || [];
    
    // Filtrar peticiones dentro de la ventana de tiempo
    historial = historial.filter(timestamp => ahora - timestamp < ventanaMs);
    
    // Verificar si excede el límite
    if (historial.length >= maxPeticiones) {
      return res.status(429).json({
        success: false,
        mensaje: 'Demasiadas peticiones',
        detalle: `Has excedido el límite de ${maxPeticiones} peticiones en ${ventanaMs / 60000} minutos`,
        codigo: 'RATE_LIMIT_EXCEEDED',
        reintentar_en: Math.ceil((historial[0] + ventanaMs - ahora) / 1000) + ' segundos'
      });
    }
    
    // Agregar timestamp actual al historial
    historial.push(ahora);
    peticionesPorUsuario.set(usuarioId, historial);
    
    next();
  };
};

// ====== EXPORTAR MIDDLEWARES ======
module.exports = {
  verificarToken,
  verificarRol,
  autenticacionOpcional,
  rateLimitPorUsuario
};