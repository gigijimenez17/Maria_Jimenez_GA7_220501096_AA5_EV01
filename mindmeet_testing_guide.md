# 🧪 Guía Completa de Pruebas - MindMeet API

Esta guía te ayudará a probar exhaustivamente la integración entre el frontend y el backend.

## 📋 Pre-requisitos

- ✅ Backend corriendo en `http://localhost:10000`
- ✅ Frontend corriendo (Live Server o http-server)
- ✅ MongoDB Atlas conectado
- ✅ Postman o navegador con DevTools

---

## 🎯 Test 1: Verificar Conexión Backend

### Paso 1: Verificar que el servidor está corriendo

```bash
npm start
```

**Resultado esperado:**
```
===============================================
  MINDMEET API REST - SERVIDOR ACTIVO
===============================================
✓ Servidor escuchando en puerto: 10000
✓ Conexión exitosa a MongoDB Atlas
```

### Paso 2: Probar endpoint de estado

Abrir en el navegador:
```
http://localhost:10000/api/auth/status
```

**Resultado esperado:**
```json
{
  "success": true,
  "mensaje": "API de autenticación funcionando correctamente",
  "estadisticas": {
    "totalUsuarios": 0,
    "baseDatos": "Conectada",
    "timestamp": "2025-03-15T..."
  }
}
```

✅ **PASS** si ves el JSON
❌ **FAIL** si ves error de conexión

---

## 🎨 Test 2: Verificar Frontend

### Paso 1: Abrir el frontend

Abrir en el navegador:
```
http://localhost:8080
```
(o el puerto que use tu servidor)

### Paso 2: Verificar carga inicial

**Checklist:**
- ✅ Logo "M" visible
- ✅ Título "MindMeet" visible
- ✅ Tabs de navegación visibles
- ✅ Formulario de login visible
- ✅ Indicador de API en la esquina inferior derecha

### Paso 3: Verificar consola (F12)

Abrir DevTools (F12) → Pestaña Console

**Deberías ver:**
```
MindMeet inicializado
📡 Petición GET a: /auth/status
✓ Respuesta recibida: {success: true, ...}
✓ API conectada: {...}
Aplicación inicializada correctamente
✓ MindMeet JavaScript con integración backend cargado
```

### Paso 4: Verificar indicador de API

El punto en la esquina inferior derecha debe:
- Iniciar amarillo (conectando)
- Cambiar a verde (conectado)
- Mostrar "Conectado al servidor"
- Desaparecer después de 2 segundos

✅ **PASS** si todo funciona
❌ **FAIL** si hay errores en consola o punto rojo

---

## 🔐 Test 3: Registro de Usuario

### Paso 1: Completar formulario de registro

1. Click en pestaña "Crear Cuenta"
2. Completar:
   - **Nombre:** Juan Pérez
   - **Email:** juan.test@mindmeet.com
   - **Contraseña:** password123
   - **Confirmar Contraseña:** password123
3. Click en "Crear Cuenta"

### Paso 2: Verificar consola del navegador

**Deberías ver:**
```
📝 Procesando registro con backend...
📡 Petición POST a: /auth/register
✓ Respuesta recibida: {success: true, ...}
✓ Registro exitoso
```

### Paso 3: Verificar notificación

Debe aparecer notificación verde:
```
✓ ¡Cuenta creada exitosamente!
```

### Paso 4: Verificar redirección

- Debe redirigir automáticamente al Dashboard
- Debe mostrar "¡Bienvenido de nuevo, Juan!"
- Tab "Iniciar Sesión" debe ocultarse
- Botón "Salir" debe aparecer en la navegación

### Paso 5: Verificar consola del backend

En la terminal donde corre el servidor:
```
📝 Solicitud de registro recibida
- Email: juan.test@mindmeet.com
- Nombre: Juan Pérez
✓ Contraseña encriptada correctamente
✓ Usuario creado exitosamente
```

### Paso 6: Verificar en MongoDB Atlas

1. Ir a MongoDB Atlas
2. Click en "Browse Collections"
3. Seleccionar base de datos `mindmeet`
4. Seleccionar colección `usuarios`

**Deberías ver:**
```json
{
  "_id": "...",
  "nombre": "Juan Pérez",
  "email": "juan.test@mindmeet.com",
  "password": "$2a$10$...", // Hash encriptado
  "activo": true,
  "rol": "usuario",
  "fechaCreacion": "2025-03-15T...",
  "createdAt": "2025-03-15T...",
  "updatedAt": "2025-03-15T..."
}
```

✅ **PASS** si:
- Usuario creado
- Password es un hash (comienza con $2a$)
- Redirección al dashboard funciona
- Token guardado en localStorage

❌ **FAIL** si:
- Error en consola
- No redirige
- Password en texto plano

---

## 🔓 Test 4: Cerrar Sesión

### Paso 1: Click en botón "Salir"

Click en el botón rojo "Salir" en la navegación

### Paso 2: Verificar acciones

**Deberías ver:**
- Notificación: "Sesión cerrada correctamente"
- Redirección a pantalla de login
- Tab "Iniciar Sesión" visible nuevamente
- Botón "Salir" oculto

### Paso 3: Verificar localStorage

En consola del navegador (F12):
```javascript
localStorage.getItem('mindmeet_token')
// Debería retornar: null

localStorage.getItem('mindmeet_user')
// Debería retornar: null
```

✅ **PASS** si todo se limpia correctamente
❌ **FAIL** si token sigue en localStorage

---

## 🔑 Test 5: Inicio de Sesión

### Paso 1: Completar formulario

1. En pantalla de login:
   - **Email:** juan.test@mindmeet.com
   - **Contraseña:** password123
2. Click en "Iniciar Sesión"

### Paso 2: Verificar consola

**Deberías ver:**
```
🔐 Intentando iniciar sesión...
📡 Petición POST a: /auth/login
✓ Respuesta recibida: {success: true, ...}
✓ Login exitoso
```

### Paso 3: Verificar backend

En terminal del servidor:
```
🔐 Solicitud de inicio de sesión recibida
- Email: juan.test@mindmeet.com
✓ Autenticación exitosa
```

### Paso 4: Verificar redirección

- Debe redirigir al Dashboard
- Notificación: "¡Bienvenido de vuelta!"
- Nombre actualizado en dashboard

### Paso 5: Verificar token en localStorage

En consola del navegador:
```javascript
localStorage.getItem('mindmeet_token')
// Debería retornar: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

localStorage.getItem('mindmeet_user')
// Debería retornar: '{"id":"...","nombre":"Juan Pérez",...}'
```

✅ **PASS** si todo funciona
❌ **FAIL** si no redirige o no guarda token

---

## ❌ Test 6: Errores de Validación

### Test 6.1: Email inválido

1. Intentar registrar con email: `usuario@invalido`
2. **Resultado esperado:** Error "Por favor ingresa un correo válido"

### Test 6.2: Contraseña corta

1. Intentar registrar con password: `123`
2. **Resultado esperado:** Error "La contraseña debe tener al menos 8 caracteres"

### Test 6.3: Contraseñas no coinciden

1. Password: `password123`
2. Confirmar: `password456`
3. **Resultado esperado:** Error "Las contraseñas no coinciden"

### Test 6.4: Email duplicado

1. Intentar registrar nuevamente con `juan.test@mindmeet.com`
2. **Resultado esperado:** Error "Este email ya está registrado"

### Test 6.5: Credenciales incorrectas

1. Login con password incorrecto
2. **Resultado esperado:** Error "Email o contraseña incorrectos"

✅ **PASS** si todos los errores se muestran correctamente
❌ **FAIL** si permite datos inválidos

---

## 🔒 Test 7: Rutas Protegidas

### Paso 1: Cerrar sesión

Click en "Salir"

### Paso 2: Intentar acceder a Dashboard

Click en tab "Panel Principal"

### Paso 3: Verificar bloqueo

**Debería:**
- Mostrar notificación: "Debes iniciar sesión primero"
- Redirigir automáticamente a login
- NO mostrar contenido del dashboard

### Paso 4: Iniciar sesión

Login con credenciales correctas

### Paso 5: Acceder a Dashboard

Ahora sí debe permitir acceso al dashboard

✅ **PASS** si protege las rutas
❌ **FAIL** si permite acceso sin autenticación

---

## 🔄 Test 8: Persistencia de Sesión

### Paso 1: Iniciar sesión

Login con credenciales

### Paso 2: Recargar página

Presionar F5 o recargar el navegador

### Paso 3: Verificar sesión

**Debería:**
- Mantener la sesión activa
- Mostrar dashboard automáticamente
- NO redirigir a login

### Paso 4: Verificar token

En consola:
```javascript
const api = window.ApiService;
api.isAuthenticated()
// Debería retornar: true

api.isTokenExpired()
// Debería retornar: false
```

✅ **PASS** si mantiene la sesión
❌ **FAIL** si pierde la sesión al recargar

---

## 🚀 Test 9: Navegación Completa

### Flujo completo:

1. ✅ Login exitoso
2. ✅ Dashboard muestra datos
3. ✅ Click en "Nueva Reunión"
4. ✅ Pantalla de grabación se muestra
5. ✅ Timer inicia automáticamente
6. ✅ Click en "Finalizar Reunión"
7. ✅ Pantalla de análisis se muestra
8. ✅ Click en "Generar Acta Final"
9. ✅ Pantalla de documentos se muestra
10. ✅ Click en "Salir"
11. ✅ Vuelve a login

✅ **PASS** si todo el flujo funciona
❌ **FAIL** si alguna pantalla falla

---

## 📊 Test 10: Pruebas con Postman

### Collection de pruebas:

```json
{
  "info": {
    "name": "MindMeet API Tests"
  },
  "item": [
    {
      "name": "Status Check",
      "request": {
        "method": "GET",
        "url": "http://localhost:10000/api/auth/status"
      }
    },
    {
      "name": "Register User",
      "request": {
        "method": "POST",
        "url": "http://localhost:10000/api/auth/register",
        "body": {
          "mode": "raw",
          "raw": "{\n  \"nombre\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\",\n  \"confirmPassword\": \"password123\"\n}"
        }
      }
    },
    {
      "name": "Login User",
      "request": {
        "method": "POST",
        "url": "http://localhost:10000/api/auth/login",
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\"\n}"
        }
      }
    },
    {
      "name": "Get Profile",
      "request": {
        "method": "GET",
        "url": "http://localhost:10000/api/auth/perfil",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}"
          }
        ]
      }
    }
  ]
}
```

---

## 🐛 Test 11: Manejo de Errores

### Test 11.1: Backend caído

1. Detener el servidor (Ctrl+C)
2. Intentar hacer login en frontend
3. **Resultado esperado:**
   - Punto rojo en indicador de API
   - Notificación: "Error de conexión con el servidor"
   - No crash de la aplicación

### Test 11.2: MongoDB desconectado

1. Cambiar MONGODB_URI a una URL inválida
2. Reiniciar servidor
3. **Resultado esperado:**
   - Servidor no inicia
   - Mensaje de error claro en consola

### Test 11.3: Token expirado

1. En consola del navegador:
```javascript
localStorage.setItem('mindmeet_token', 'token_invalido')
```
2. Recargar página
3. **Resultado esperado:**
   - Token se limpia automáticamente
   - Redirige a login

✅ **PASS** si maneja todos los errores gracefully
❌ **FAIL** si la app crashea

---

## 📱 Test 12: Responsive (Móvil)

### Paso 1: Abrir DevTools (F12)

### Paso 2: Toggle Device Toolbar

Click en el ícono de móvil o presionar `Ctrl+Shift+M`

### Paso 3: Probar en diferentes tamaños

- iPhone SE (375px)
- iPhone 12 Pro (390px)
- iPad (768px)
- iPad Pro (1024px)

### Checklist:

- ✅ Logo y navegación responsive
- ✅ Formularios legibles
- ✅ Botones accesibles (tamaño mínimo 44px)
- ✅ Dashboard se reorganiza correctamente
- ✅ Sin scroll horizontal
- ✅ Notificaciones visibles

---

## ✅ Checklist Final de Integración

### Backend:
- [ ] Servidor inicia sin errores
- [ ] MongoDB conectado
- [ ] Endpoints responden correctamente
- [ ] Validaciones funcionan
- [ ] Errores bien manejados
- [ ] Logs claros en consola

### Frontend:
- [ ] Carga sin errores
- [ ] Indicador de API funciona
- [ ] Formularios validan correctamente
- [ ] Notificaciones se muestran
- [ ] Navegación fluida
- [ ] Token se guarda/elimina correctamente

### Integración:
- [ ] Registro funciona end-to-end
- [ ] Login funciona end-to-end
- [ ] Sesión persiste al recargar
- [ ] Logout limpia todo
- [ ] Rutas protegidas funcionan
- [ ] Errores se muestran al usuario

### Seguridad:
- [ ] Passwords encriptados en BD
- [ ] Token JWT válido
- [ ] Variables de entorno seguras
- [ ] CORS configurado
- [ ] Validaciones en backend Y frontend

---

## 🎉 ¡Felicidades!

Si todos los tests pasan ✅, tu aplicación MindMeet está completamente funcional y lista para usar.

Si algún test falla ❌, revisa:
1. Logs de la consola del navegador (F12)
2. Logs del servidor (terminal)
3. Variables de entorno (.env)
4. Conexión a MongoDB
5. Configuración de CORS