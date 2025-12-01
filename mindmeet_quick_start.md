# ⚡ Inicio Rápido - MindMeet API

Guía de 5 minutos para poner en marcha el proyecto completo.

## 📦 Instalación Rápida

```bash
# 1. Crear proyecto
mkdir mindmeet-fullstack
cd mindmeet-fullstack

# 2. Instalar dependencias
npm init -y
npm install express mongoose body-parser bcryptjs jsonwebtoken dotenv cors
npm install --save-dev nodemon

# 3. Copiar todos los archivos proporcionados en sus carpetas correspondientes
```

## 🗂️ Estructura de Archivos

```
mindmeet-fullstack/
│
├── config/
│   └── config.js                    # ✅ Configuración centralizada
│
├── middleware/
│   └── auth.middleware.js           # ✅ Middleware de autenticación
│
├── models/
│   └── User.js                      # ✅ Modelo de usuario
│
├── routes/
│   └── auth.routes.js               # ✅ Rutas de autenticación
│
├── frontend/
│   ├── services/
│   │   └── api.service.js           # ✅ Servicio de API
│   ├── index.html                   # ✅ HTML integrado
│   ├── styles.css                   # ✅ CSS original
│   ├── styles-additional.css        # ✅ CSS adicional
│   └── script.js                    # ✅ JavaScript integrado
│
├── .env                             # ✅ Variables de entorno
├── .gitignore                       # ✅ Archivos a ignorar
├── app.js                           # ✅ Servidor principal
├── package.json                     # ✅ Configuración npm
├── README.md                        # ✅ Documentación principal
├── DEPLOYMENT.md                    # ✅ Guía de despliegue
├── TESTING.md                       # ✅ Guía de pruebas
└── QUICK_START.md                   # ✅ Este archivo
```

## 🔧 Configuración en 3 Pasos

### 1️⃣ Configurar MongoDB Atlas (5 min)

```bash
# a) Ir a: https://www.mongodb.com/cloud/atlas
# b) Crear cuenta gratuita
# c) Crear cluster (Free tier)
# d) Crear usuario de base de datos
# e) Agregar IP: 0.0.0.0/0 (permite todas)
# f) Copiar cadena de conexión
```

### 2️⃣ Crear archivo .env

```env
PORT=10000
NODE_ENV=development
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/mindmeet
JWT_SECRET=tu_clave_secreta_super_segura_2025
JWT_EXPIRES_IN=7d
CORS_ORIGIN=*
```

### 3️⃣ Actualizar package.json

```json
{
  "scripts": {
    "start": "nodemon app.js",
    "dev": "nodemon app.js",
    "prod": "node app.js"
  }
}
```

## 🚀 Ejecutar el Proyecto

### Terminal 1 - Backend:
```bash
npm start
```

**Deberías ver:**
```
===============================================
  MINDMEET API REST - SERVIDOR ACTIVO
===============================================
✓ Servidor escuchando en puerto: 10000
✓ Conexión exitosa a MongoDB Atlas
===============================================
```

### Terminal 2 - Frontend:

**Opción A - Live Server (VSCode):**
1. Instalar extensión "Live Server"
2. Click derecho en `frontend/index.html`
3. Seleccionar "Open with Live Server"

**Opción B - http-server:**
```bash
npm install -g http-server
cd frontend
http-server -p 8080
```

### Abrir navegador:
```
http://localhost:8080
```

## ✅ Verificación Rápida

### 1. Backend funcionando:
```bash
curl http://localhost:10000/api/auth/status
```

**Respuesta esperada:**
```json
{"success": true, "mensaje": "API funcionando..."}
```

### 2. Frontend cargado:
- ✅ Ver logo "M" y título "MindMeet"
- ✅ Ver formulario de login
- ✅ Ver punto verde en esquina inferior derecha

### 3. Crear cuenta de prueba:
```
Nombre: Test User
Email: test@mindmeet.com
Password: password123
```

### 4. Verificar en MongoDB Atlas:
- Ir a "Browse Collections"
- Ver usuario creado en colección `usuarios`
- Password debe estar encriptado (hash)

## 🎯 Endpoints Disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/auth/status` | Estado de la API |
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/perfil` | Obtener perfil (requiere token) |

## 📝 Ejemplo de Uso con Postman

### 1. Registro:
```http
POST http://localhost:10000/api/auth/register
Content-Type: application/json

{
  "nombre": "María García",
  "email": "maria@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

### 2. Login:
```http
POST http://localhost:10000/api/auth/login
Content-Type: application/json

{
  "email": "maria@example.com",
  "password": "password123"
}
```

**Guardar el token de la respuesta**

### 3. Perfil:
```http
GET http://localhost:10000/api/auth/perfil
Authorization: Bearer [TOKEN_AQUI]
```

## 🐛 Solución Rápida de Problemas

### ❌ Error: Cannot connect to MongoDB
```bash
# Verificar:
# 1. Cadena de conexión correcta en .env
# 2. IP en whitelist (0.0.0.0/0)
# 3. Usuario y contraseña correctos
```

### ❌ Error: Port 10000 already in use
```bash
# Windows
netstat -ano | findstr :10000
taskkill /PID [PID] /F

# Mac/Linux
lsof -ti :10000 | xargs kill -9
```

### ❌ Error: CORS policy blocked
```javascript
// En app.js, agregar:
app.use(cors({
  origin: 'http://localhost:8080',
  credentials: true
}));
```

### ❌ Frontend no conecta con backend
```javascript
// En frontend/services/api.service.js, verificar:
this.baseURL = 'http://localhost:10000/api';
```

## 📚 Archivos de Referencia

- **README.md** - Documentación completa
- **DEPLOYMENT.md** - Guía de despliegue paso a paso
- **TESTING.md** - Guía de pruebas exhaustivas

## 🎓 Características Implementadas

### Backend ✅
- ✅ API REST con Express.js
- ✅ Conexión a MongoDB Atlas
- ✅ Autenticación con JWT
- ✅ Encriptación de contraseñas (bcrypt)
- ✅ Validaciones exhaustivas
- ✅ Manejo de errores
- ✅ CORS configurado
- ✅ Middleware de autenticación

### Frontend ✅
- ✅ Interfaz moderna y responsive
- ✅ Sistema de autenticación completo
- ✅ Servicio de API centralizado
- ✅ Gestión de tokens en localStorage
- ✅ Notificaciones en tiempo real
- ✅ Validación de formularios
- ✅ Indicador de estado de API
- ✅ Rutas protegidas
- ✅ Persistencia de sesión

### Seguridad ✅
- ✅ Passwords encriptados
- ✅ Tokens JWT
- ✅ Validación doble (frontend + backend)
- ✅ Variables de entorno
- ✅ Manejo seguro de errores

## 🎉 ¡Listo para Usar!

Si has llegado hasta aquí y todo funciona:

1. ✅ Backend conectado a MongoDB
2. ✅ Frontend cargado correctamente
3. ✅ Registro de usuario funciona
4. ✅ Login funciona y devuelve token
5. ✅ Dashboard se muestra correctamente

**¡Tu aplicación MindMeet está lista!** 🚀

## 📞 Próximos Pasos

1. Lee **TESTING.md** para pruebas completas
2. Lee **DEPLOYMENT.md** para desplegar en producción
3. Personaliza los estilos en `styles.css`
4. Agrega más funcionalidades

## 💡 Tips

- Usa `console.log()` para debugging
- Revisa la consola del navegador (F12)
- Monitorea logs del servidor
- Verifica MongoDB Atlas regularmente
- Mantén `.env` fuera de Git

---

**Desarrollado siguiendo las directrices del SENA**
*Componente: Desarrollo de API REST*