/*
===============================================
MINDMEET - MODELO DE USUARIO
Define la estructura de datos del usuario en MongoDB
===============================================
*/

// ====== IMPORTACIÓN DE MONGOOSE ======
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ====== DEFINICIÓN DEL ESQUEMA DE USUARIO ======
// Un esquema define la estructura de los documentos en MongoDB
const userSchema = new mongoose.Schema({
  // Nombre completo del usuario
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true, // Elimina espacios al inicio y final
    minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
    maxlength: [100, 'El nombre no puede exceder 100 caracteres']
  },

  // Correo electrónico (único para cada usuario)
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true, // No permite emails duplicados
    lowercase: true, // Convierte a minúsculas
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Por favor ingresa un email válido'
    ]
  },

  // Contraseña (se almacenará encriptada)
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [8, 'La contraseña debe tener al menos 8 caracteres'],
    select: false // No se devuelve en las consultas por defecto (seguridad)
  },

  // Estado de la cuenta
  activo: {
    type: Boolean,
    default: true
  },

  // Rol del usuario (para permisos futuros)
  rol: {
    type: String,
    enum: ['usuario', 'admin'],
    default: 'usuario'
  },

  // Fecha de creación de la cuenta
  fechaCreacion: {
    type: Date,
    default: Date.now
  },

  // Última fecha de inicio de sesión
  ultimoAcceso: {
    type: Date,
    default: null
  }
}, {
  // Opciones del esquema
  timestamps: true, // Agrega createdAt y updatedAt automáticamente
  collection: 'usuarios' // Nombre de la colección en MongoDB
});

// ====== MIDDLEWARE ANTES DE GUARDAR ======
// Se ejecuta antes de guardar un usuario en la base de datos
// Encripta la contraseña si es nueva o ha sido modificada
userSchema.pre('save', async function(next) {
  // Si la contraseña no ha sido modificada, continuar
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generar salt (sal) para el hash
    // El número 10 indica la complejidad del hash (recomendado)
    const salt = await bcrypt.genSalt(10);
    
    // Encriptar la contraseña con el salt generado
    this.password = await bcrypt.hash(this.password, salt);
    
    console.log('✓ Contraseña encriptada correctamente');
    next();
  } catch (error) {
    console.error('✗ Error al encriptar contraseña:', error);
    next(error);
  }
});

// ====== MÉTODO PARA COMPARAR CONTRASEÑAS ======
// Método de instancia que permite verificar si una contraseña es correcta
// Se usa en el proceso de autenticación (login)
userSchema.methods.compararPassword = async function(passwordIngresado) {
  try {
    // bcrypt.compare compara la contraseña en texto plano con el hash
    // Retorna true si coinciden, false si no
    const esCorrecta = await bcrypt.compare(passwordIngresado, this.password);
    return esCorrecta;
  } catch (error) {
    console.error('✗ Error al comparar contraseñas:', error);
    throw new Error('Error en la verificación de contraseña');
  }
};

// ====== MÉTODO PARA OBTENER DATOS PÚBLICOS ======
// Devuelve los datos del usuario sin información sensible
userSchema.methods.obtenerDatosPublicos = function() {
  return {
    id: this._id,
    nombre: this.nombre,
    email: this.email,
    rol: this.rol,
    activo: this.activo,
    fechaCreacion: this.fechaCreacion,
    ultimoAcceso: this.ultimoAcceso
  };
};

// ====== ÍNDICES PARA MEJOR RENDIMIENTO ======
// Crear índice en el campo email para búsquedas más rápidas
userSchema.index({ email: 1 });

// ====== CREACIÓN Y EXPORTACIÓN DEL MODELO ======
// Mongoose crea el modelo basado en el esquema
// El modelo permite realizar operaciones CRUD en la colección 'usuarios'
const User = mongoose.model('User', userSchema);

module.exports = User;