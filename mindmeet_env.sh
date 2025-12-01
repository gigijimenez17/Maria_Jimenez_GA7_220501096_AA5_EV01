# ===============================================
# MINDMEET - VARIABLES DE ENTORNO
# Configuración de la aplicación
# ===============================================

# Puerto del servidor
PORT=10000

# Ambiente de ejecución (development, production)
NODE_ENV=development

# Conexión a MongoDB Atlas
# Reemplaza <usuario>, <contraseña> y <cluster> con tus datos reales
MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>.mongodb.net/mindmeet?retryWrites=true&w=majority

# Clave secreta para JWT (cambiar por una clave segura en producción)
JWT_SECRET=mindmeet_secret_key_2025_super_secure

# Tiempo de expiración del token (7d = 7 días, 24h = 24 horas)
JWT_EXPIRES_IN=7d

# ===============================================
# NOTAS IMPORTANTES:
# 1. Este archivo NO debe subirse a repositorios públicos
# 2. Agregar .env al archivo .gitignore
# 3. En producción, usar claves seguras y aleatorias
# ===============================================