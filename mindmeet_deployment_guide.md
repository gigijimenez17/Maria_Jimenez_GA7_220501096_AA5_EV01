# 🚀 Guía de Despliegue - MindMeet API

Esta guía completa te llevará paso a paso desde la instalación hasta el despliegue en producción.

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación Local](#instalación-local)
3. [Configuración de MongoDB Atlas](#configuración-de-mongodb-atlas)
4. [Estructura del Proyecto](#estructura-del-proyecto)
5. [Pruebas Locales](#pruebas-locales)
6. [Integración Frontend-Backend](#integración-frontend-backend)
7. [Despliegue en Producción](#despliegue-en-producción)
8. [Solución de Problemas](#solución-de-problemas)

---

## 📦 Requisitos Previos

### Software Necesario

- **Node.js** v16 o superior
- **npm** v7 o superior
- **Git**
- **Editor de código** (VSCode recomendado)
- **Postman** o Thunder Client para pruebas

### Verificar Instalaciones

```bash
node --version
npm --version
git --version
```

---

## 💻 Instalación Local

### Paso 1: Clonar o Crear el Proyecto

```bash
# Crear directorio del proyecto
mkdir mindmeet-api
cd mindmeet-api

# Inicializar Git
git init
```

### Paso 2: Crear Estructura de Carpetas

```
mindmeet-api/
│
├── config/
│   └── config.js
│
├── middleware/
│   └── auth.middleware.js
│
├── models/
│   └── User.js
│
├── routes/
│   └── auth.routes.js
│
├── frontend/
│   ├── services/
│   │   └── api.service.js
│   ├── index.html
│   ├── styles.css
│   └── script.js
│
├── .env
├── .gitignore
├── app.js
├── package.json
└── README.md
```

### Paso 3: Inicializar package.json

```bash
npm init -y
```

### Paso 4: Instalar Dependencias

```bash
# Dependencias principales
npm install express mongoose body-parser bcryptjs jsonwebtoken dotenv cors

# Dependencias de desarrollo
npm install --save-dev nodemon
```

### Paso 5: Configurar package.json

Agregar los scripts en `package.json`:

```json
"scripts": {
  "start": "nodemon app.js",
  "dev": "nodemon app.js",
  "prod": "node app.js"
}
```

---

## 🗄️ Configuración de MongoDB Atlas

### Paso 1: Crear Cuenta

1. Ir a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crear cuenta gratuita
3. Verificar email

### Paso 2: Crear Cluster

1. Click en "Build a Database"
2. Seleccionar **FREE** (Shared)
3. Elegir proveedor: **AWS** o **Google Cloud**
4. Región: Seleccionar la más cercana a Colombia
5. Cluster Name: `mindmeet-cluster`
6. Click "Create"

### Paso 3: Configurar Seguridad

#### 3.1 Crear Usuario de Base de Datos

1. Ir a "Database Access"
2. Click "Add New Database User"
3. Authentication Method: **Password**
4. Username: `mindmeet_admin`
5. Password: Generar automática o crear una segura
6. **⚠️ IMPORTANTE: Guardar esta contraseña**
7. Database User Privileges: **Atlas admin**
8. Click "Add User"

#### 3.2 Configurar IP Whitelist

1. Ir a "Network Access"
2. Click "Add IP Address"
3. Para desarrollo: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. Para producción: Agregar solo las IPs específicas
5. Click "Confirm"

### Paso 4: Obtener Cadena de Conexión

1. Ir a "Database" (Clusters)
2. Click "Connect" en tu cluster
3. Seleccionar "Connect your application"
4. Driver: **Node.js** version **4.1 or later**
5. Copiar la cadena de conexión:

```
mongodb+srv://mindmeet_admin:<password>@mindmeet-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

6. Reemplazar `<password>` con tu contraseña real
7. Agregar el nombre de la base de datos:

```
mongodb+srv://mindmeet_admin:TU_PASSWORD@mindmeet-cluster.xxxxx.mongodb.net/mindmeet?retryWrites=true&w=majority
```

### Paso 5: Configurar Variables de Entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# Puerto del servidor
PORT=10000

# Ambiente
NODE_ENV=development

# MongoDB Atlas
MONGODB_URI=mongodb+srv://mindmeet_admin:TU_PASSWORD@mindmeet-cluster.xxxxx.mongodb.net/mindmeet?retryWrites=true&w=majority

# JWT Secret (cambiar por una clave segura)
JWT_SECRET=tu_clave_super_secreta_aqui_2025

# JWT Expiration
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=*
```

### Paso 6: Crear .gitignore

```bash
# Dependencias
node_modules/

# Variables de entorno
.env
.env.local
.env.production

# Logs
logs/
*.log

# Sistema
.DS_Store
Thumbs.db

# IDEs
.vscode/
.idea/
```

---

## 🧪 Pruebas Locales

### Paso 1: Iniciar el Servidor

```bash
npm start
```

Deberías ver:

```
===============================================
  MINDMEET API REST - SERVIDOR ACTIVO
===============================================
✓ Servidor escuchando en puerto: 10000
✓ URL: http://localhost:10000
✓ Ambiente: development
===============================================
✓ Conexión exitosa a MongoDB Atlas
✓ Base de datos: mindmeet
===============================================
```

### Paso 2: Probar con Postman

#### Test 1: Verificar Estado de la API

```
GET http://localhost:10000/api/auth/status
```

**Respuesta esperada:**
```json
{
  "success": true,
  "mensaje": "API de autenticación funcionando correctamente",
  "estadisticas": {
    "totalUsuarios": 0,
    "baseDatos": "Conectada",
    "timestamp": "2025-03-15T10:00:00.000Z"
  }
}
```

#### Test 2: Registro de Usuario

```
POST http://localhost:10000/api/auth/register
Content-Type: application/json

{
  "nombre": "María Jiménez",
  "email": "maria@mindmeet.com",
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
    "id": "65f9c8b7a2d4e1f3b8c9d0e1",
    "nombre": "María Jiménez",
    "email": "maria@mindmeet.com",
    "rol": "usuario",
    "activo": true,
    "fechaCreacion": "2025-03-15T10:05:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tipoToken": "Bearer"
}
```

#### Test 3: Inicio de Sesión

```
POST http://localhost:10000/api/auth/login
Content-Type: application/json

{
  "email": "maria@mindmeet.com",
  "password": "password123"
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "mensaje": "¡Bienvenido de vuelta!",
  "usuario": {
    "id": "65f9c8b7a2d4e1f3b8c9d0e1",
    "nombre": "María Jiménez",
    "email": "maria@mindmeet.com",
    "rol": "usuario",
    "activo": true,
    "ultimoAcceso": "2025-03-15T10:10:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tipoToken": "Bearer"
}
```

#### Test 4: Obtener Perfil (Ruta Protegida)

```
GET http://localhost:10000/api/auth/perfil
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "usuario": {
    "id": "65f9c8b7a2d4e1f3b8c9d0e1",
    "nombre": "María Jiménez",
    "email": "maria@mindmeet.com",
    "rol": "usuario",
    "activo": true
  }
}
```

---

## 🔗 Integración Frontend-Backend

### Paso 1: Configurar CORS en el Backend

Ya está configurado en `app.js`:

```javascript
const cors = require('cors');
app.use(cors());
```

### Paso 2: Actualizar URL en api.service.js

En `frontend/services/api.service.js`, verificar:

```javascript
this.baseURL = 'http://localhost:10000/api';
```

### Paso 3: Servir el Frontend

Opción 1 - Con Live Server (VSCode):
1. Instalar extensión "Live Server"
2. Click derecho en `index.html` → "Open with Live Server"

Opción 2 - Con http-server:
```bash
npm install -g http-server
cd frontend
http-server -p 8080
```

### Paso 4: Probar la Integración

1. Abrir el navegador en `http://localhost:8080` (o el puerto de Live Server)
2. Intentar crear una cuenta
3. Verificar que aparezca la notificación de éxito
4. Verificar en la consola del navegador (F12) los logs de las peticiones
5. Intentar iniciar sesión
6. Verificar que redirija al dashboard

### Paso 5: Verificar en MongoDB

1. Ir a MongoDB Atlas
2. Click en "Browse Collections"
3. Deberías ver la colección `usuarios` con el usuario creado
4. Verificar que el campo `password` esté encriptado (hash)

---

## 🌐 Despliegue en Producción

### Opción 1: Heroku (Recomendado para principiantes)

#### 1. Crear cuenta en Heroku
- Ir a [heroku.com](https://heroku.com)
- Crear cuenta gratuita

#### 2. Instalar Heroku CLI
```bash
npm install -g heroku
heroku login
```

#### 3. Preparar el proyecto
```bash
# Crear Procfile
echo "web: node app.js" > Procfile

# Agregar engine a package.json
"engines": {
  "node": "16.x"
}
```

#### 4. Desplegar
```bash
heroku create mindmeet-api
git add .
git commit -m "Preparar para producción"
git push heroku main

# Configurar variables de entorno
heroku config:set MONGODB_URI="tu_cadena_mongodb"
heroku config:set JWT_SECRET="tu_clave_secreta"
heroku config:set NODE_ENV="production"
```

#### 5. URL de producción
```
https://mindmeet-api.herokuapp.com
```

### Opción 2: Vercel

#### 1. Instalar Vercel CLI
```bash
npm install -g vercel
```

#### 2. Crear vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "app.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "app.js"
    }
  ]
}
```

#### 3. Desplegar
```bash
vercel --prod
```

### Opción 3: Railway

1. Ir a [railway.app](https://railway.app)
2. Conectar con GitHub
3. Seleccionar repositorio
4. Agregar variables de entorno
5. Desplegar automáticamente

---

## 🛠️ Solución de Problemas

### Error: Cannot connect to MongoDB

**Síntoma:**
```
✗ Error al conectar con MongoDB: MongoServerError
```

**Soluciones:**
1. Verificar que la contraseña en `.env` sea correcta
2. Verificar que la IP esté en la whitelist
3. Verificar que el string de conexión esté completo
4. Intentar con otra región del cluster

### Error: Port already in use

**Síntoma:**
```
Error: listen EADDRINUSE: address already in use :::10000
```

**Solución:**
```bash
# Windows
netstat -ano | findstr :10000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti :10000 | xargs kill -9
```

### Error: Token inválido en frontend

**Síntoma:**
- Usuario no puede acceder al dashboard
- Token expirado constantemente

**Soluciones:**
1. Verificar que `JWT_SECRET` sea el mismo en backend y frontend
2. Limpiar localStorage: `localStorage.clear()`
3. Verificar que el token se esté guardando correctamente

### Error: CORS policy

**Síntoma:**
```
Access to fetch at 'http://localhost:10000' from origin 'http://localhost:8080' 
has been blocked by CORS policy
```

**Solución:**
Agregar en `app.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:8080',
  credentials: true
}));
```

### Passwords no coinciden

**Síntoma:**
- Login falla siempre aunque la contraseña es correcta

**Solución:**
1. Verificar que bcrypt esté instalado: `npm list bcryptjs`
2. Verificar que el middleware `pre('save')` esté funcionando
3. Verificar en MongoDB que el password sea un hash, no texto plano

---

## 📊 Monitoreo y Logs

### Ver logs en desarrollo
```bash
# Los logs aparecen en la terminal
npm start
```

### Ver logs en Heroku
```bash
heroku logs --tail
```

### Ver logs en Vercel
```bash
vercel logs
```

---

## 🔒 Checklist de Seguridad

Antes de desplegar en producción:

- [ ] Cambiar `JWT_SECRET` por una clave aleatoria fuerte
- [ ] Configurar CORS solo para dominios específicos
- [ ] Agregar rate limiting
- [ ] Implementar HTTPS
- [ ] Validar todas las entradas del usuario
- [ ] Agregar .env al .gitignore
- [ ] Configurar MongoDB solo con IPs específicas
- [ ] Actualizar todas las dependencias
- [ ] Implementar logging apropiado
- [ ] Configurar variables de entorno en producción

---

## 📞 Soporte

Si tienes problemas:

1. Revisa esta guía completa
2. Verifica los logs del servidor
3. Verifica la consola del navegador (F12)
4. Verifica que MongoDB Atlas esté accesible
5. Revisa la configuración de CORS

---

## ✅ Verificación Final

Para verificar que todo funciona:

1. ✅ Servidor inicia sin errores
2. ✅ MongoDB Atlas conectado
3. ✅ Registro de usuario funciona
4. ✅ Login funciona y devuelve token
5. ✅ Token se guarda en localStorage
6. ✅ Dashboard se muestra correctamente
7. ✅ Cierre de sesión funciona
8. ✅ Rutas protegidas requieren autenticación

---

**¡Felicidades! 🎉**

Tu API REST de MindMeet está completamente funcional y lista para producción.