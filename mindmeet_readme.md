# MindMeet API REST - Sistema de Autenticación

API REST para el sistema de autenticación de MindMeet (Sistema de Reuniones con Inteligencia Artificial).

##  Descripción

Esta API proporciona servicios de registro e inicio de sesión para el proyecto MindMeet, implementada siguiendo las directrices del componente formativo "Construcción de API - Desarrollo API REST" del SENA.

##  Tecnologías Utilizadas

- **Node.js** - Entorno de ejecución
- **Express.js** - Framework web
- **MongoDB Atlas** - Base de datos NoSQL en la nube
- **Mongoose** - ODM para MongoDB
- **bcryptjs** - Encriptación de contraseñas
- **jsonwebtoken** - Autenticación con JWT
- **Body-parser** - Procesamiento de datos JSON
- **Nodemon** - Recarga automática del servidor

##  Instalación

### 1. Clonar o crear el proyecto

```bash
mkdir mindmeet-api
cd mindmeet-api
```

### 2. Inicializar proyecto Node.js

```bash
npm init -y
```

### 3. Instalar dependencias

```bash
npm install express mongoose body-parser bcryptjs jsonwebtoken dotenv cors
npm install --save-dev nodemon
```

### 4. Configurar MongoDB Atlas

1. Crear cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crear un cluster gratuito
3. Crear un usuario de base de datos
4. Obtener la cadena de conexión
5. Agregar tu IP a la lista blanca

### 5. Configurar variables de entorno

Crear archivo `.env` en la raíz del proyecto:

```
PORT=10000
NODE_ENV=development
MONGODB_URI=tu_cadena_de_conexion_mongodb
JWT_SECRET=tu_clave_secreta_jwt
```

### 6. Estructura de carpetas

```
mindmeet-api/
│
├── models/
│   └── User.js
│
├── routes/
│   └── auth.routes.js
│
├── .env
├── .gitignore
├── app.js
├── package.json
└── README.md
```

##  Endpoints de la API

### Base URL
```
http://localhost:10000/api/auth
```

### 1. Registro de Usuario

**Endpoint:** `POST /api/auth/register`

**Body (JSON):**
```json
{
  "nombre": "María Jiménez",
  "email": "maria@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Respuesta exitosa (201):**
```json
{
  "success": true,
  "mensaje": "¡Cuenta creada exitosamente!",
  "usuario": {
    "id": "65abc123...",
    "nombre": "María Jiménez",
    "email": "maria@example.com",
    "rol": "usuario",
    "activo": true,
    "fechaCreacion": "2025-03-15T10:30:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tipoToken": "Bearer"
}
```

**Respuesta error (400):**
```json
{
  "success": false,
  "mensaje": "Todos los campos son obligatorios"
}
```

**Respuesta error (409):**
```json
{
  "success": false,
  "mensaje": "Este email ya está registrado",
  "sugerencia": "Intenta iniciar sesión o usa otro email"
}
```

### 2. Inicio de Sesión

**Endpoint:** `POST /api/auth/login`

**Body (JSON):**
```json
{
  "email": "maria@example.com",
  "password": "password123"
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "mensaje": "¡Bienvenido de vuelta!",
  "usuario": {
    "id": "65abc123...",
    "nombre": "María Jiménez",
    "email": "maria@example.com",
    "rol": "usuario",
    "activo": true,
    "ultimoAcceso": "2025-03-15T10:35:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tipoToken": "Bearer"
}
```

**Respuesta error (401):**
```json
{
  "success": false,
  "mensaje": "Error en la autenticación",
  "detalle": "Email o contraseña incorrectos"
}
```

### 3. Verificar Estado de la API

**Endpoint:** `GET /api/auth/status`

**Respuesta (200):**
```json
{
  "success": true,
  "mensaje": "API de autenticación funcionando correctamente",
  "estadisticas": {
    "totalUsuarios": 15,
    "baseDatos": "Conectada",
    "timestamp": "2025-03-15T10:40:00.000Z"
  }
}
```

### 4. Obtener Perfil (Ruta Protegida)

**Endpoint:** `GET /api/auth/perfil`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Respuesta (200):**
```json
{
  "success": true,
  "usuario": {
    "id": "65abc123...",
    "nombre": "María Jiménez",
    "email": "maria@example.com",
    "rol": "usuario",
    "activo": true
  }
}
```

##  Uso

### Iniciar el servidor

```bash
npm start
```

El servidor iniciará en `http://localhost:10000`

### Probar con Postman o Thunder Client

1. **Registro:**
   - Método: POST
   - URL: `http://localhost:10000/api/auth/register`
   - Headers: `Content-Type: application/json`
   - Body: JSON con nombre, email y password

2. **Login:**
   - Método: POST
   - URL: `http://localhost:10000/api/auth/login`
   - Headers: `Content-Type: application/json`
   - Body: JSON con email y password

3. **Verificar Estado:**
   - Método: GET
   - URL: `http://localhost:10000/api/auth/status`

##  Seguridad

-  Contraseñas encriptadas con bcrypt (salt de 10 rondas)
-  Tokens JWT para autenticación
-  Validación de datos de entrada
-  Protección contra inyección de código
-  Headers CORS configurados
-  Campo password oculto por defecto en consultas

##  Validaciones Implementadas

### Registro:
- Nombre mínimo 2 caracteres
- Email con formato válido
- Password mínimo 8 caracteres
- Email único (no duplicados)
- Confirmación de contraseña

### Login:
- Email y password obligatorios
- Verificación de usuario existente
- Verificación de cuenta activa
- Comparación segura de contraseñas

##  Casos de Prueba

### Registro Exitoso
```bash
curl -X POST http://localhost:10000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

### Login Exitoso
```bash
curl -X POST http://localhost:10000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

##  Integración con Frontend

Para integrar con el frontend de MindMeet (HTML/CSS/JS), modificar las funciones en `script.js`:

```javascript
// Ejemplo de función de registro
async function handleRegister(event) {
    event.preventDefault();
    
    const datos = {
        nombre: document.getElementById('register-name').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value,
        confirmPassword: document.getElementById('confirm-password').value
    };
    
    try {
        const response = await fetch('http://localhost:10000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });
        
        const resultado = await response.json();
        
        if (resultado.success) {
            // Guardar token
            localStorage.setItem('token', resultado.token);
            // Redirigir al dashboard
            switchScreen('dashboard');
            showNotification(resultado.mensaje, 'success');
        } else {
            showNotification(resultado.mensaje, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error al conectar con el servidor', 'error');
    }
}
```

##  Solución de Problemas

### Error: No se puede conectar a MongoDB
- Verificar credenciales en `.env`
- Verificar que la IP esté en la lista blanca de MongoDB Atlas
- Verificar conexión a internet

### Error: Puerto en uso
- Cambiar el puerto en `.env`
- Cerrar otras aplicaciones en el puerto 10000

### Error: Módulo no encontrado
- Ejecutar `npm install` nuevamente
- Verificar que todas las dependencias estén instaladas

## 📚 Referencias

- [Documento SENA - Desarrollo API REST](Desarrollo_API_REST.pdf)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT Introduction](https://jwt.io/introduction)

##  Autores

MindMeet Team
- Basado en el componente formativo del SENA
- Proyecto MindMeet - Sistema de Reuniones con IA

##  Licencia

Este proyecto es parte del programa de formación del SENA - Técnico en programación de aplicaciones y servicios para la nube.

---

**Nota:** Esta API fue desarrollada siguiendo las directrices del documento "Desarrollo de la API REST" del SENA, implementando las mejores prácticas de seguridad y arquitectura de software.