/*
===============================================
MINDMEET - SERVICIO DE API (FRONTEND)
Maneja todas las peticiones HTTP al backend
===============================================
*/

/**
 * Clase para manejar todas las comunicaciones con la API
 */
class ApiService {
  constructor() {
    // URL base de la API (cambiar en producción)
    this.baseURL = 'http://localhost:10000/api';
    
    // Token de autenticación (se guarda en localStorage)
    this.token = localStorage.getItem('mindmeet_token') || null;
  }

  // ====== MÉTODO AUXILIAR: REALIZAR PETICIONES HTTP ======
  /**
   * Realiza una petición HTTP a la API
   * @param {string} endpoint - Endpoint de la API
   * @param {string} method - Método HTTP (GET, POST, PUT, DELETE)
   * @param {object} data - Datos a enviar (opcional)
   * @returns {Promise} Respuesta de la API
   */
  async request(endpoint, method = 'GET', data = null) {
    // Configuración de headers
    const headers = {
      'Content-Type': 'application/json',
    };

    // Agregar token de autenticación si existe
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    // Configuración de la petición
    const config = {
      method: method,
      headers: headers,
    };

    // Agregar body si hay datos
    if (data && (method === 'POST' || method === 'PUT')) {
      config.body = JSON.stringify(data);
    }

    try {
      console.log(`📡 Petición ${method} a: ${endpoint}`);
      
      // Realizar petición
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      
      // Parsear respuesta JSON
      const responseData = await response.json();
      
      console.log(`✓ Respuesta recibida:`, responseData);

      // Retornar datos con información del status
      return {
        success: response.ok,
        status: response.status,
        data: responseData
      };

    } catch (error) {
      console.error('✗ Error en petición:', error);
      
      return {
        success: false,
        status: 0,
        data: {
          success: false,
          mensaje: 'Error de conexión con el servidor',
          error: error.message
        }
      };
    }
  }

  // ====== MÉTODOS DE AUTENTICACIÓN ======

  /**
   * Registra un nuevo usuario
   * @param {object} userData - Datos del usuario (nombre, email, password)
   * @returns {Promise} Respuesta del registro
   */
  async register(userData) {
    console.log('📝 Intentando registrar usuario...');
    
    const response = await this.request('/auth/register', 'POST', userData);
    
    // Si el registro es exitoso, guardar el token
    if (response.success && response.data.token) {
      this.setToken(response.data.token);
      this.saveUserData(response.data.usuario);
      console.log('✓ Token guardado correctamente');
    }
    
    return response;
  }

  /**
   * Inicia sesión de un usuario
   * @param {object} credentials - Credenciales (email, password)
   * @returns {Promise} Respuesta del login
   */
  async login(credentials) {
    console.log('🔐 Intentando iniciar sesión...');
    
    const response = await this.request('/auth/login', 'POST', credentials);
    
    // Si el login es exitoso, guardar el token
    if (response.success && response.data.token) {
      this.setToken(response.data.token);
      this.saveUserData(response.data.usuario);
      console.log('✓ Token guardado correctamente');
    }
    
    return response;
  }

  /**
   * Cierra la sesión del usuario
   */
  logout() {
    console.log('👋 Cerrando sesión...');
    
    // Eliminar token y datos del usuario
    this.token = null;
    localStorage.removeItem('mindmeet_token');
    localStorage.removeItem('mindmeet_user');
    
    console.log('✓ Sesión cerrada');
  }

  /**
   * Obtiene el perfil del usuario autenticado
   * @returns {Promise} Datos del perfil
   */
  async getProfile() {
    console.log('👤 Obteniendo perfil de usuario...');
    return await this.request('/auth/perfil', 'GET');
  }

  /**
   * Verifica el estado de la API
   * @returns {Promise} Estado de la API
   */
  async checkStatus() {
    console.log('🔍 Verificando estado de la API...');
    return await this.request('/auth/status', 'GET');
  }

  // ====== MÉTODOS DE GESTIÓN DE TOKEN ======

  /**
   * Guarda el token en localStorage
   * @param {string} token - Token JWT
   */
  setToken(token) {
    this.token = token;
    localStorage.setItem('mindmeet_token', token);
  }

  /**
   * Obtiene el token actual
   * @returns {string|null} Token o null
   */
  getToken() {
    return this.token;
  }

  /**
   * Verifica si hay un usuario autenticado
   * @returns {boolean} True si está autenticado
   */
  isAuthenticated() {
    return this.token !== null;
  }

  /**
   * Guarda los datos del usuario en localStorage
   * @param {object} userData - Datos del usuario
   */
  saveUserData(userData) {
    localStorage.setItem('mindmeet_user', JSON.stringify(userData));
  }

  /**
   * Obtiene los datos del usuario guardados
   * @returns {object|null} Datos del usuario o null
   */
  getUserData() {
    const userData = localStorage.getItem('mindmeet_user');
    return userData ? JSON.parse(userData) : null;
  }

  /**
   * Decodifica el token JWT (sin verificación)
   * @returns {object|null} Datos del token decodificado
   */
  decodeToken() {
    if (!this.token) return null;
    
    try {
      // Dividir el token en sus partes
      const parts = this.token.split('.');
      if (parts.length !== 3) return null;
      
      // Decodificar la parte del payload (segunda parte)
      const payload = JSON.parse(atob(parts[1]));
      
      return payload;
    } catch (error) {
      console.error('Error al decodificar token:', error);
      return null;
    }
  }

  /**
   * Verifica si el token ha expirado
   * @returns {boolean} True si ha expirado
   */
  isTokenExpired() {
    const decoded = this.decodeToken();
    if (!decoded || !decoded.exp) return true;
    
    // exp viene en segundos, Date.now() en milisegundos
    return decoded.exp * 1000 < Date.now();
  }
}

// ====== EXPORTAR INSTANCIA ÚNICA (SINGLETON) ======
// Esto asegura que solo haya una instancia de ApiService
const apiService = new ApiService();

// Hacer disponible globalmente para usar en script.js
if (typeof window !== 'undefined') {
  window.ApiService = apiService;
}

// Para uso con módulos ES6
export default apiService;