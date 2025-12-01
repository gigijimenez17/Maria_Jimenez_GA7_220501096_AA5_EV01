/*
===============================================
MINDMEET - SISTEMA DE REUNIONES CON IA
JavaScript principal integrado con Backend API
===============================================
*/

// ====== VARIABLES GLOBALES ======
let currentAuthView = 'login';
let isLoading = false;
let recordingTimer = null;
let recordingTime = 0;
let isRecording = false;
let currentMeetingData = {};

// Instancia del servicio de API
let api;

// ====== INICIALIZACIÓN ======
document.addEventListener('DOMContentLoaded', function() {
    console.log('MindMeet inicializado');
    initializeApplication();
});

/**
 * Inicializa la aplicación
 */
async function initializeApplication() {
    // Inicializar servicio de API
    api = window.ApiService;
    
    // Verificar estado de la API
    await checkApiStatus();
    
    // Verificar si hay usuario autenticado
    checkAuthStatus();
    
    // Configurar event listeners
    setupNavigationListeners();
    setupFormListeners();
    setupDocumentSearch();
    
    console.log('Aplicación inicializada correctamente');
}

// ====== VERIFICACIÓN DE API Y AUTENTICACIÓN ======

/**
 * Verifica el estado de la API
 */
async function checkApiStatus() {
    const statusElement = document.getElementById('api-status');
    const statusDot = statusElement?.querySelector('.status-dot');
    const statusText = statusElement?.querySelector('.status-text');
    
    try {
        const response = await api.checkStatus();
        
        if (response.success) {
            console.log('✓ API conectada:', response.data);
            
            if (statusDot && statusText) {
                statusDot.className = 'status-dot connected';
                statusText.textContent = 'Conectado al servidor';
                setTimeout(() => {
                    if (statusElement) statusElement.style.opacity = '0';
                }, 2000);
            }
        } else {
            console.warn('⚠ API no disponible');
            
            if (statusDot && statusText) {
                statusDot.className = 'status-dot warning';
                statusText.textContent = 'Servidor no disponible';
            }
            
            showNotification('Servidor no disponible. Modo offline.', 'warning');
        }
    } catch (error) {
        console.error('Error al verificar API:', error);
        
        if (statusDot && statusText) {
            statusDot.className = 'status-dot error';
            statusText.textContent = 'Error de conexión';
        }
        
        showNotification('No se pudo conectar al servidor', 'error');
    }
}

/**
 * Verifica si hay un usuario autenticado
 */
function checkAuthStatus() {
    if (api.isAuthenticated() && !api.isTokenExpired()) {
        // Usuario autenticado, ir al dashboard
        const userData = api.getUserData();
        console.log('✓ Usuario autenticado:', userData);
        
        // Actualizar UI con datos del usuario
        updateUserInterface(userData);
        
        // Ir al dashboard automáticamente
        setTimeout(() => {
            switchScreen('dashboard');
        }, 500);
    } else {
        // No hay usuario autenticado o token expirado
        console.log('Usuario no autenticado');
        api.logout(); // Limpiar datos si el token expiró
        switchScreen('login');
    }
}

/**
 * Actualiza la interfaz con datos del usuario
 */
function updateUserInterface(userData) {
    // Actualizar nombre en dashboard
    const welcomeText = document.querySelector('.welcome-text h2');
    if (welcomeText && userData.nombre) {
        welcomeText.textContent = `¡Bienvenido de nuevo, ${userData.nombre.split(' ')[0]}!`;
    }
    
    // Mostrar botón de cerrar sesión
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.style.display = 'block';
    }
    
    // Ocultar tab de login cuando esté autenticado
    const loginTab = document.querySelector('[data-screen="login"]');
    if (loginTab) {
        loginTab.style.display = 'none';
    }
}

// ====== FUNCIONES DE NAVEGACIÓN ======

function setupNavigationListeners() {
    const navTabs = document.querySelectorAll('.nav-tab');
    navTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const screenName = this.getAttribute('data-screen');
            
            // Verificar autenticación para pantallas protegidas
            if (screenName !== 'login' && !api.isAuthenticated()) {
                showNotification('Debes iniciar sesión primero', 'warning');
                switchScreen('login');
                return;
            }
            
            switchScreen(screenName);
        });
    });
}

function switchScreen(screenName) {
    console.log(`Cambiando a pantalla: ${screenName}`);
    
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
    
    const targetScreen = document.getElementById(screenName);
    if (targetScreen) {
        setTimeout(() => {
            targetScreen.classList.add('active');
        }, 100);
        
        handleScreenSwitch(screenName);
    }
    
    updateNavigationState(screenName);
}

function handleScreenSwitch(screenName) {
    switch(screenName) {
        case 'dashboard':
            updateDashboardData();
            break;
        case 'recording':
            initializeRecording();
            break;
        case 'analysis':
            loadAnalysisData();
            break;
        case 'documents':
            loadDocuments();
            break;
    }
}

function updateNavigationState(activeScreen) {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
        tab.setAttribute('aria-selected', 'false');
    });
    
    const activeTab = document.querySelector(`[data-screen="${activeScreen}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
        activeTab.setAttribute('aria-selected', 'true');
    }
}

// ====== SISTEMA DE AUTENTICACIÓN CON BACKEND ======

function setupFormListeners() {
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function showAuthView(viewName) {
    console.log(`Cambiando a vista de autenticación: ${viewName}`);
    
    const authViews = document.querySelectorAll('.auth-view');
    authViews.forEach(view => {
        view.classList.remove('active');
    });

    const targetView = document.getElementById(viewName + '-view');
    if (targetView) {
        setTimeout(() => {
            targetView.classList.add('active');
        }, 150);
    }

    updateAuthNavigationState(viewName);
    currentAuthView = viewName;
    clearFormErrors();
}

function updateAuthNavigationState(viewName) {
    const authNavBtns = document.querySelectorAll('.auth-nav-btn');
    authNavBtns.forEach(btn => btn.classList.remove('active'));

    if (viewName === 'login' || viewName === 'register') {
        const activeBtn = document.querySelector(`[onclick="showAuthView('${viewName}')"]`);
        if (activeBtn) activeBtn.classList.add('active');
    }
}

// ====== MANEJO DE FORMULARIO DE LOGIN (INTEGRADO CON BACKEND) ======

async function handleLogin(event) {
    event.preventDefault();
    console.log('📝 Procesando login con backend...');
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    let isValid = true;

    clearFormErrors();

    // Validaciones del frontend
    if (!email || !validateEmail(email)) {
        showFieldError('login-email', 'Por favor ingresa un correo válido');
        isValid = false;
    }

    if (!password) {
        showFieldError('login-password', 'La contraseña es requerida');
        isValid = false;
    }

    if (!isValid) return;

    // Mostrar estado de carga
    setLoading('login-btn', true);
    
    try {
        // ====== LLAMADA AL BACKEND ======
        const response = await api.login({
            email: email,
            password: password
        });

        setLoading('login-btn', false);

        // ====== PROCESAR RESPUESTA ======
        if (response.success && response.data.success) {
            console.log('✓ Login exitoso');
            
            // Actualizar interfaz con datos del usuario
            updateUserInterface(response.data.usuario);
            
            // Mostrar notificación de éxito
            showNotification(response.data.mensaje, 'success');
            
            // Cambiar al dashboard
            setTimeout(() => {
                switchScreen('dashboard');
            }, 500);
            
        } else {
            // Error en la autenticación
            console.log('✗ Login fallido:', response.data.mensaje);
            
            // Mostrar mensaje de error del backend
            showNotification(
                response.data.mensaje || 'Error al iniciar sesión',
                'error'
            );
            
            // Resaltar campos con error
            showFieldError('login-email', '');
            showFieldError('login-password', response.data.detalle || 'Verifica tus credenciales');
        }
        
    } catch (error) {
        setLoading('login-btn', false);
        console.error('✗ Error en login:', error);
        showNotification('Error de conexión con el servidor', 'error');
    }
}

// ====== MANEJO DE FORMULARIO DE REGISTRO (INTEGRADO CON BACKEND) ======

async function handleRegister(event) {
    event.preventDefault();
    console.log('📝 Procesando registro con backend...');
    
    const nombre = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    let isValid = true;

    clearFormErrors();

    // Validaciones del frontend
    if (!validateName(nombre)) {
        showFieldError('register-name', 'El nombre debe tener al menos 2 caracteres');
        isValid = false;
    }

    if (!email || !validateEmail(email)) {
        showFieldError('register-email', 'Por favor ingresa un correo válido');
        isValid = false;
    }

    if (!validatePassword(password)) {
        showFieldError('register-password', 'La contraseña debe tener al menos 8 caracteres');
        isValid = false;
    }

    if (password !== confirmPassword) {
        showFieldError('confirm-password', 'Las contraseñas no coinciden');
        isValid = false;
    }

    if (!isValid) return;

    // Mostrar estado de carga
    setLoading('register-btn', true);
    
    try {
        // ====== LLAMADA AL BACKEND ======
        const response = await api.register({
            nombre: nombre,
            email: email,
            password: password,
            confirmPassword: confirmPassword
        });

        setLoading('register-btn', false);

        // ====== PROCESAR RESPUESTA ======
        if (response.success && response.data.success) {
            console.log('✓ Registro exitoso');
            
            // Actualizar interfaz con datos del usuario
            updateUserInterface(response.data.usuario);
            
            // Mostrar notificación de éxito
            showNotification(response.data.mensaje, 'success');
            
            // Cambiar al dashboard
            setTimeout(() => {
                switchScreen('dashboard');
            }, 500);
            
        } else {
            // Error en el registro
            console.log('✗ Registro fallido:', response.data.mensaje);
            
            // Mostrar mensaje de error del backend
            showNotification(
                response.data.mensaje || 'Error al crear la cuenta',
                'error'
            );
            
            // Si es error de email duplicado, resaltar el campo
            if (response.data.mensaje.includes('email')) {
                showFieldError('register-email', response.data.mensaje);
            }
        }
        
    } catch (error) {
        setLoading('register-btn', false);
        console.error('✗ Error en registro:', error);
        showNotification('Error de conexión con el servidor', 'error');
    }
}

// ====== FUNCIÓN DE CIERRE DE SESIÓN ======

function handleLogout() {
    console.log('👋 Cerrando sesión...');
    
    // Llamar al método logout del servicio
    api.logout();
    
    // Ocultar botón de cerrar sesión
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.style.display = 'none';
    }
    
    // Mostrar tab de login
    const loginTab = document.querySelector('[data-screen="login"]');
    if (loginTab) {
        loginTab.style.display = 'block';
    }
    
    // Mostrar notificación
    showNotification('Sesión cerrada correctamente', 'success');
    
    // Volver a la pantalla de login
    setTimeout(() => {
        switchScreen('login');
        showAuthView('login');
    }, 500);
}

// ====== FUNCIONES DE VALIDACIÓN ======

function validateField(event) {
    const field = event.target;
    const fieldId = field.id;
    const value = field.value.trim();
    
    switch(fieldId) {
        case 'login-email':
        case 'register-email':
        case 'forgot-email':
            if (!value) {
                showFieldError(fieldId, 'El correo electrónico es requerido');
            } else if (!validateEmail(value)) {
                showFieldError(fieldId, 'Por favor ingresa un correo válido');
            } else {
                showFieldSuccess(fieldId);
            }
            break;
            
        case 'register-name':
            if (!validateName(value)) {
                showFieldError(fieldId, 'El nombre debe tener al menos 2 caracteres');
            } else {
                showFieldSuccess(fieldId);
            }
            break;
            
        case 'login-password':
        case 'register-password':
            if (!value) {
                showFieldError(fieldId, 'La contraseña es requerida');
            } else if (!validatePassword(value)) {
                showFieldError(fieldId, 'La contraseña debe tener al menos 8 caracteres');
            } else {
                showFieldSuccess(fieldId);
            }
            break;
            
        case 'confirm-password':
            const password = document.getElementById('register-password').value;
            if (value !== password) {
                showFieldError(fieldId, 'Las contraseñas no coinciden');
            } else {
                showFieldSuccess(fieldId);
            }
            break;
    }
}

function clearFieldError(event) {
    const field = event.target;
    const errorElement = document.getElementById(field.id + '-error');
    
    if (field.classList.contains('error') && field.value.trim()) {
        field.classList.remove('error');
        if (errorElement) errorElement.style.display = 'none';
    }
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password.length >= 8;
}

function validateName(name) {
    return name.trim().length >= 2;
}

function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(fieldId + '-error');
    
    if (field && errorElement) {
        field.classList.add('error');
        field.classList.remove('success');
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        field.focus();
    }
}

function showFieldSuccess(fieldId) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(fieldId + '-error');
    
    if (field && errorElement) {
        field.classList.remove('error');
        field.classList.add('success');
        errorElement.style.display = 'none';
    }
}

function clearFormErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    const formInputs = document.querySelectorAll('.form-input');
    
    errorMessages.forEach(error => error.style.display = 'none');
    formInputs.forEach(input => input.classList.remove('error', 'success'));
}

function setLoading(buttonId, loading) {
    const button = document.getElementById(buttonId);
    if (button) {
        if (loading) {
            button.classList.add('loading');
            button.disabled = true;
            button.setAttribute('data-original-text', button.textContent);
            button.textContent = 'Procesando...';
        } else {
            button.classList.remove('loading');
            button.disabled = false;
            const originalText = button.getAttribute('data-original-text');
            if (originalText) {
                button.textContent = originalText;
            }
        }
    }
}

function handleForgotPassword(event) {
    event.preventDefault();
    
    const email = document.getElementById('forgot-email').value.trim();
    
    if (!email || !validateEmail(email)) {
        showFieldError('forgot-email', 'Por favor ingresa un correo válido');
        return;
    }

    setLoading('forgot-btn', true);
    
    setTimeout(() => {
        setLoading('forgot-btn', false);
        showAuthView('success');
        showNotification('Enlace de recuperación enviado', 'success');
    }, 1500);
}

function handleSocialLogin(provider) {
    console.log(`Login con ${provider}`);
    showNotification(`Función de ${provider} en desarrollo`, 'info');
}

// ====== FUNCIONES DEL DASHBOARD ======

function updateDashboardData() {
    animateNumbers();
    loadRecentMeetings();
    
    // Cargar datos adicionales del usuario si es necesario
    const userData = api.getUserData();
    if (userData) {
        console.log('Datos del usuario en dashboard:', userData);
    }
}

function animateNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    const finalValues = [24, 18, 94, 12];
    
    statNumbers.forEach((element, index) => {
        const finalValue = finalValues[index];
        let currentValue = 0;
        const increment = finalValue / 20;
        const suffix = element.textContent.includes('%') ? '%' : 
                      element.textContent.includes('h') ? 'h' : '';
        
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                currentValue = finalValue;
                clearInterval(timer);
            }
            element.textContent = Math.round(currentValue) + suffix;
        }, 50);
    });
}

function loadRecentMeetings() {
    console.log('Reuniones recientes cargadas');
}

// ====== FUNCIONES DE GRABACIÓN ======

function initializeRecording() {
    if (!isRecording) {
        startRecording();
    }
}

function startRecording() {
    console.log('Iniciando grabación...');
    isRecording = true;
    recordingTime = 0;
    
    updateRecordingTimer();
    recordingTimer = setInterval(updateRecordingTimer, 1000);
    
    simulateParticipantActivity();
}

function updateRecordingTimer() {
    recordingTime++;
    const minutes = Math.floor(recordingTime / 60);
    const seconds = recordingTime % 60;
    const timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    const timerElement = document.querySelector('.timer');
    if (timerElement) {
        timerElement.textContent = timeDisplay;
    }
}

function pauseRecording() {
    if (recordingTimer) {
        clearInterval(recordingTimer);
        recordingTimer = null;
    }
    isRecording = false;
    console.log('Grabación pausada');
}

function resumeRecording() {
    if (!recordingTimer) {
        recordingTimer = setInterval(updateRecordingTimer, 1000);
    }
    isRecording = true;
    console.log('Grabación reanudada');
}

function finishRecording() {
    if (recordingTimer) {
        clearInterval(recordingTimer);
        recordingTimer = null;
    }
    isRecording = false;
    
    currentMeetingData = {
        duration: recordingTime,
        participants: ['María Jiménez', 'Brayan Barón', 'José Egurrola'],
        timestamp: new Date()
    };
    
    console.log('Grabación finalizada', currentMeetingData);
    switchScreen('analysis');
}

function simulateParticipantActivity() {
    const participants = document.querySelectorAll('.participant-avatar');
    
    setInterval(() => {
        participants.forEach(participant => {
            if (Math.random() > 0.7) {
                participant.style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.5)';
                setTimeout(() => {
                    participant.style.boxShadow = '';
                }, 1000);
            }
        });
    }, 3000);
}

// ====== FUNCIONES DE ANÁLISIS ======

function loadAnalysisData() {
    console.log('Cargando datos de análisis...');
    loadTranscript();
    animateMindMapNodes();
}

function loadTranscript() {
    console.log('Transcripción cargada');
}

function animateMindMapNodes() {
    const nodes = document.querySelectorAll('.mindmap-node');
    
    nodes.forEach((node, index) => {
        setTimeout(() => {
            node.style.opacity = '0';
            node.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                node.style.transition = 'all 0.5s ease';
                node.style.opacity = '1';
                node.style.transform = 'scale(1)';
            }, 100);
        }, index * 200);
    });
}

function editMindMap() {
    showNotification('Función de edición en desarrollo', 'info');
}

function exportMindMapPDF() {
    showNotification('Exportando mapa mental a PDF...', 'info');
    
    setTimeout(() => {
        showNotification('Mapa mental exportado exitosamente', 'success');
    }, 2000);
}

function generateFinalDocument() {
    showNotification('Generando acta final...', 'info');
    
    setTimeout(() => {
        switchScreen('documents');
        showNotification('Acta generada exitosamente', 'success');
    }, 2000);
}

// ====== FUNCIONES DE DOCUMENTOS ======

function setupDocumentSearch() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('input', handleDocumentSearch);
    }
}

function handleDocumentSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const documentCards = document.querySelectorAll('.document-card');
    
    documentCards.forEach(card => {
        const title = card.querySelector('.document-title').textContent.toLowerCase();
        const type = card.querySelector('.document-type').textContent.toLowerCase();
        
        if (title.includes(searchTerm) || type.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = searchTerm ? 'none' : 'block';
        }
    });
}

function loadDocuments() {
    console.log('Cargando documentos...');
}

// ====== SISTEMA DE NOTIFICACIONES ======

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    // Icono según el tipo
    let icon = '';
    switch(type) {
        case 'success': icon = '✓'; break;
        case 'error': icon = '✗'; break;
        case 'warning': icon = '⚠'; break;
        case 'info': icon = 'ℹ'; break;
    }
    
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${icon}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 12px;
                padding: 16px 20px;
                box-shadow: 0 8px 24px rgba(0,0,0,0.15);
                z-index: 10000;
                max-width: 400px;
                min-width: 300px;
                animation: slideIn 0.3s ease;
            }
            .notification-success { border-left: 4px solid #10b981; }
            .notification-error { border-left: 4px solid #ef4444; }
            .notification-info { border-left: 4px solid #3b82f6; }
            .notification-warning { border-left: 4px solid #f59e0b; }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 12px;
            }
            .notification-icon {
                font-size: 20px;
                font-weight: bold;
            }
            .notification-message {
                flex: 1;
                font-size: 14px;
                color: #1e293b;
            }
            .notification-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #64748b;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: color 0.2s;
            }
            .notification-close:hover {
                color: #1e293b;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// ====== MANEJO DE ERRORES GLOBALES ======

window.addEventListener('error', function(event) {
    console.error('Error global:', event.error);
    showNotification('Ha ocurrido un error inesperado', 'error');
});

window.addEventListener('unhandledrejection', function(event) {
    console.error('Promesa rechazada:', event.reason);
    showNotification('Error de conexión', 'error');
});

console.log('✓ MindMeet JavaScript con integración backend cargado');